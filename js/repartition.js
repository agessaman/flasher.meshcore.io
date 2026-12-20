import { flashMd5, hex } from './flash-md5.js';
import { recoverSpiffs, spiffsUsage, writeSpiffs } from './spiffs.js?v=20261219b';

const TABLE = 0x8000;
const TABLE_SIZE = 0xc00;
const SECTOR = 4096;
export const APP_ADDRESS = 0x10000;

export function parsePartitions(bytes, limit = 0x1000000) {
  if(bytes.length !== TABLE_SIZE) throw new Error('Incomplete ESP32 partition table.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const entries = [];
  for(let i = 0; i < bytes.length; i += 32) {
    const magic = view.getUint16(i, true);
    if(magic === 0xebeb) {
      if(hex(bytes.subarray(i + 16, i + 32)) !== flashMd5(bytes.subarray(0, i))) {
        throw new Error('Partition table checksum failed.');
      }
      break;
    }
    if(magic === 0xffff) break;
    if(magic !== 0x50aa) throw new Error('Invalid ESP32 partition table.');
    const type = bytes[i + 2];
    const subtype = bytes[i + 3];
    const offset = view.getUint32(i + 4, true);
    const size = view.getUint32(i + 8, true);
    const flags = view.getUint32(i + 28, true);
    const label = hex(bytes.subarray(i + 12, i + 28));
    if(!size || offset < TABLE + SECTOR || offset % SECTOR || size % SECTOR ||
       offset + size > limit || entries.some(e => offset < e.offset + e.size && e.offset < offset + size)) {
      throw new Error('Invalid or overlapping partitions, or firmware too large for this device.');
    }
    entries.push({ type, subtype, offset, size, flags, label });
  }
  return entries.sort((a, b) => a.offset - b.offset);
}

function dataPartition(entries, subtype) {
  const matches = entries.filter(e => e.type === 1 && e.subtype === subtype);
  return matches.length === 1 ? matches[0] : null;
}

function samePartition(a, b) {
  return a && b && a.offset === b.offset && a.size === b.size &&
    a.type === b.type && a.subtype === b.subtype && a.flags === b.flags && a.label === b.label;
}

// Custom uploads can be renamed. Look for both the ESP table and the
// app header so an ordinary app-only binary stays on the update path.
export async function hasMergedLayout(file) {
  if(file.size <= APP_ADDRESS) return false;
  const bytes = new Uint8Array(await file.slice(TABLE, APP_ADDRESS + 1).arrayBuffer());
  return bytes[0] === 0xaa && bytes[1] === 0x50 && bytes[APP_ADDRESS - TABLE] === 0xe9;
}

// The bundled readFlash returns just the data, leaving the stub's last
// SLIP frame (the 16-byte digest) queued for the next command.
async function readVerified(loader, offset, size, progress) {
  // readFlash copies its growing result on each packet. Bound that cost
  // and the number of bytes the USB stub can have in flight at once.
  const result = new Uint8Array(size);
  const chunk = 0x20000;
  for(let start = 0; start < size; start += chunk) {
    const length = Math.min(chunk, size - start);
    const bytes = await loader.readFlash(offset + start, length,
      (_, done) => progress?.((start + done) / size));
    const { value: digest } = await loader.transport.read(loader.FLASH_READ_TIMEOUT).next();
    if(bytes.length !== length || digest?.length !== 16 || hex(digest) !== flashMd5(bytes)) {
      throw new Error('Flash read verification failed. Nothing was written. Reconnect and try again.');
    }
    result.set(bytes, start);
  }
  return result;
}

const IDENTITY = '/identity/_main.id';
const PREFS = ['/prefs.json', '/com_prefs', '/node_prefs', '/new_prefs'];

export function rebuildStorage(raw, size, stock) {
  const { files: recovered, damaged } = recoverSpiffs(raw);
  const critical = damaged.find(name => name === IDENTITY || PREFS.includes(name));
  if(critical) {
    return { damaged, reason: `Your identity or preferences could not be recovered. ${critical} is damaged.` };
  }
  const identity = recovered.find(f => f.name === IDENTITY);
  const prefs = recovered.filter(f => PREFS.includes(f.name));
  if(!identity && prefs.length) {
    return { damaged, reason: `Your identity file (${IDENTITY}) is missing.` };
  }
  if(identity && identity.data.length !== 96) {
    return { damaged: [...damaged, IDENTITY], reason: 'Your identity file must be exactly 96 bytes.' };
  }
  for(const file of prefs) {
    if(!file.data.length) return { damaged: [...damaged, file.name], reason: `${file.name} is empty.` };
    if(file.name !== '/prefs.json') continue;
    try {
      JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(file.data));
    }
    catch {
      return { damaged: [...damaged, file.name], reason: '/prefs.json is not valid JSON.' };
    }
  }
  const files = recovered.filter(f => !f.name.startsWith('/bl/') && !(stock && f.name === '/mqtt.json'));
  const { used, capacity } = spiffsUsage(files, size);
  if(used > capacity * 0.75) {
    return { damaged, reason: 'Your files would use more than 75% of the new storage. Free up space and try again.' };
  }
  return { damaged, image: writeSpiffs(files, size) };
}

// The review callback must explicitly approve any erase. Canceling, a bad
// transfer, or a failed conversion must never turn into an automatic wipe.
export async function prepareEsp32Flash(loader, image, {
  address, eraseAll, paired, stock, review, onReadProgress,
}) {
  const original = { eraseAll, fileArray: [{ address, data: image }] };
  if(address !== 0 || eraseAll) return original;

  const limit = await loader.getFlashSize() * 1024; // bundled loader reports KiB
  if(!limit) throw new Error('Could not confirm flash capacity. Nothing was written.');
  const next = parsePartitions(image.subarray(TABLE, TABLE + TABLE_SIZE), limit);
  const app = next.find(e => e.type === 0 && e.offset === APP_ADDRESS);
  const nvs = dataPartition(next, 2);
  const storage = dataPartition(next, 0x82);
  if(!app || image[APP_ADDRESS] !== 0xe9 || image.length > limit) {
    throw new Error('Invalid merged firmware or wrong flash size. Nothing was written.');
  }

  const table = await readVerified(loader, TABLE, TABLE_SIZE);
  const current = parsePartitions(table, limit);
  if(paired && current.length === next.length && next.every((p, i) => samePartition(p, current[i]))) {
    // The app in the merged artifact is the normal update. Leave the
    // installed bootloader, partition table, OTA selection and data alone.
    return { eraseAll: false, fileArray: [
      { address: APP_ADDRESS, data: image.subarray(APP_ADDRESS, APP_ADDRESS + app.size) },
    ] };
  }

  const previous = dataPartition(current, 0x82);
  let reason;
  if(!current.length) {
    reason = 'No partition table was found. For a new device, choose Erase device to install the firmware.';
  }
  else if(!previous || !storage || previous.flags || storage.flags || storage.offset < APP_ADDRESS + app.size) {
    reason = 'The device and firmware need compatible, unencrypted SPIFFS storage.';
  }
  else if(!samePartition(nvs, dataPartition(current, 2)) || nvs.offset + nvs.size > APP_ADDRESS) {
    reason = 'The settings partition (NVS) changed or is missing.';
  }

  // A merged file contains padding over NVS. Sending even erased bytes
  // would erase those sectors. Also trim any factory SPIFFS or padding.
  const fileArray = [];
  if(!reason) {
    const afterNvs = nvs.offset + nvs.size;
    fileArray.push({ address: 0, data: image.subarray(0, nvs.offset) });
    fileArray.push({ address: afterNvs, data: image.subarray(afterNvs, storage.offset) });
    if(samePartition(previous, storage)) return { eraseAll: false, fileArray };
  }

  let backup;
  let damaged = [];
  if(previous && !previous.flags) {
    onReadProgress?.(0);
    loader.baudrate = 921600;
    await loader.changeBaud();
    const raw = await readVerified(loader, previous.offset, previous.size, onReadProgress);
    backup = new Blob([table, raw], { type: 'application/octet-stream' });
    if(!reason) {
      try {
        const rebuilt = rebuildStorage(raw, storage.size, stock);
        damaged = rebuilt.damaged;
        reason = rebuilt.reason;
        if(!reason) fileArray.push({ address: storage.offset, data: rebuilt.image });
      }
      catch(e) {
        reason = e.message;
      }
    }
  }

  const action = await review({ backup, reason, stock, damaged });
  if(action === 'erase') return { ...original, eraseAll: true };
  if(action === 'keep' && !reason) return { eraseAll: false, fileArray };
  return null;
}
