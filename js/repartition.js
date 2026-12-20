import { flashMd5, hex } from './flash-md5.js';
import { recoverSpiffs, spiffsUsage, writeSpiffs } from './spiffs.js?v=20261219b';

import { TABLE, TABLE_SIZE, parsePartitions, appUpdate, mergedFirmware } from './esp-image.js';
export { APP_ADDRESS, parsePartitions } from './esp-image.js';

function dataPartition(entries, subtype) {
  const matches = entries.filter(e => e.type === 1 && e.subtype === subtype);
  return matches.length === 1 ? matches[0] : null;
}

function samePartition(a, b) {
  return a && b && a.offset === b.offset && a.size === b.size &&
    a.type === b.type && a.subtype === b.subtype && a.flags === b.flags && a.label === b.label;
}

// Recognize renamed merged files even if the app was cut off.
export async function hasMergedLayout(file) {
  const bytes = new Uint8Array(await file.slice(TABLE, TABLE + 2).arrayBuffer());
  return bytes[0] === 0xaa && bytes[1] === 0x50;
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

// A failed conversion must never turn into an automatic wipe.
export async function prepareEsp32Flash(loader, image, {
  address, eraseAll, paired, stock, review, onReadProgress,
}) {
  if(address && eraseAll) throw new Error('Erasing requires a merged image with a bootloader and partition table.');
  const limit = await loader.getFlashSize() * 1024; // bundled loader reports KiB
  if(!limit) throw new Error('Could not confirm flash capacity. Nothing was written.');
  const target = address === 0 ? mergedFirmware(image, loader.chip, limit) : null;
  const erase = { eraseAll: true, fileArray: [{ address: 0, data: image }] };
  if(eraseAll) return erase;

  const table = await readVerified(loader, TABLE, TABLE_SIZE);
  const current = parsePartitions(table, limit);
  if(!target) return { eraseAll: false, fileArray: appUpdate(image, current, loader.chip) };

  const next = target.entries;
  const previous = dataPartition(current, 0x82);
  const storage = dataPartition(next, 0x82);
  const nvs = dataPartition(next, 2);
  if(paired && current.length === next.length && next.every((p, i) => samePartition(p, current[i]))) {
    return { eraseAll: false, fileArray: target.update };
  }

  let reason;
  if(!current.length) {
    reason = 'No partition table was found. For a new device, choose Erase device to install the firmware.';
  }
  else if(!previous || !storage || previous.flags || storage.flags) {
    reason = 'The device and firmware need compatible, unencrypted SPIFFS storage.';
  }
  else if(!samePartition(nvs, dataPartition(current, 2))) {
    reason = 'The settings partition (NVS) changed or is missing.';
  }
  else if(samePartition(previous, storage)) {
    return { eraseAll: false, fileArray: target.full };
  }

  let backup;
  let damaged = [];
  let fileArray;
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
        if(!reason) fileArray = migrationWrites(target.full, previous, storage, rebuilt.image);
      }
      catch(e) {
        reason = e.message;
      }
    }
  }

  const action = await review({ backup, reason, stock, damaged });
  if(action === 'erase') return erase;
  if(action === 'keep' && !reason) return { eraseAll: false, fileArray };
  return null;
}

function migrationWrites(full, previous, storage, data) {
  const writes = [{ address: storage.offset, data }, ...full.slice(0, -1)];
  // Preserve the old storage until all nonoverlapping writes verify. Commit the table last.
  const overlaps = w => w.address < previous.offset + previous.size && previous.offset < w.address + w.data.length;
  return [...writes.filter(w => !overlaps(w)), ...writes.filter(overlaps), full.at(-1)];
}
