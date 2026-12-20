import { flashMd5, hex } from './flash-md5.js';
import { hasSpiffsMagic, recoverSpiffs, spiffsUsage, writeSpiffs } from './spiffs.js?v=20261219d';
import { SECTOR, TABLE, TABLE_SIZE, parsePartitions, appUpdate, mergedFirmware } from './esp-image.js';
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

// MeshCore writes prefs with bare keys, so check its structure instead of using JSON.parse.
export function wellFormedPrefs(bytes) {
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes).trim(); }
  catch { return false; }
  let i = 0;
  const ws = () => { while(i < text.length && /\s/.test(text[i])) i++; };
  const string = () => {
    for(i++; i < text.length; i++) {
      if(text[i] === '\\') i++;
      else if(text[i] === '"') { i++; return true; }
    }
    return false;
  };
  const key = () => {
    if(text[i] === '"') return string();
    const start = i;
    while(i < text.length && /[A-Za-z0-9_.\-]/.test(text[i])) i++;
    return i > start;
  };
  const value = depth => {
    ws();
    if(text[i] === '{') return object(depth + 1);
    if(text[i] === '"') return string();
    const start = i;
    while(i < text.length && /[A-Za-z0-9_.+\-]/.test(text[i])) i++;
    return i > start;
  };
  const object = depth => {
    if(depth > 16 || text[i] !== '{') return false;
    i++; ws();
    if(text[i] === '}') { i++; return true; }
    for(;;) {
      ws();
      if(!key()) return false;
      ws();
      if(text[i++] !== ':' || !value(depth)) return false;
      ws();
      if(text[i] === '}') { i++; return true; }
      if(text[i++] !== ',') return false;
    }
  };
  return object(0) && i === text.length;
}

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
    if(!wellFormedPrefs(file.data)) {
      return { damaged: [...damaged, file.name], reason: '/prefs.json is unreadable.' };
    }
  }
  const files = recovered.filter(f => !f.name.startsWith('/bl/') && !(stock && f.name === '/mqtt.json'));
  const { used, capacity } = spiffsUsage(files, size);
  if(used > capacity * 0.75) {
    return { damaged, reason: 'Your files would use more than 75% of the new storage. Free up space and try again.' };
  }
  return { damaged, image: writeSpiffs(files, size) };
}

function rawBackup(parts) {
  return new Blob(parts, { type: 'application/octet-stream' });
}

async function resumeMigration(loader, limit, mac, pending, review) {
  const { firmware, table, offset, size, rebuilt, backup, damaged, stock } = pending;
  const target = mergedFirmware(firmware, loader.chip, limit);
  const current = parsePartitions(backup.subarray(0, TABLE_SIZE), limit);
  const previous = dataPartition(current, 0x82);
  const storage = dataPartition(target.entries, 0x82);
  if(!previous || backup.length !== TABLE_SIZE + previous.size || !storage || storage.flags ||
     storage.offset !== offset || storage.size !== size || rebuilt.length !== size ||
     !samePartition(dataPartition(current, 2), dataPartition(target.entries, 2)) ||
     table.length !== TABLE_SIZE || !table.every((b, i) => b === firmware[TABLE + i])) {
    throw new Error('The saved migration is inconsistent. Nothing was written.');
  }
  const action = await review({ mac, resume: true, backup: rawBackup([backup]), damaged, stock });
  if(action !== 'resume') return null;
  return { eraseAll: false, fileArray: migrationWrites(target.full, previous, storage, rebuilt) };
}

const MERGED_REQUIRED = 'Erasing requires a merged image with a bootloader and partition table.';

// A failed conversion must never turn into an automatic wipe.
export async function prepareEsp32Flash(loader, image, {
  address, eraseAll, paired, stock, review, onReadProgress, mac, pending, retrySlow,
}) {
  const limit = await loader.getFlashSize() * 1024; // bundled loader reports KiB
  if(!limit) throw new Error('Could not confirm flash capacity. Nothing was written.');
  if(pending) return resumeMigration(loader, limit, mac, pending, review);
  if(address !== 0 && eraseAll) throw new Error(MERGED_REQUIRED);
  const target = address === 0 ? mergedFirmware(image, loader.chip, limit) : null;
  const erase = { eraseAll: true, fileArray: [{ address: 0, data: image }] };
  if(eraseAll) return erase;

  let slow = false;
  async function read(offset, size, backup = false) {
    const progress = backup ? onReadProgress : undefined;
    try {
      if(backup && !slow) {
        loader.baudrate = 921600;
        await loader.changeBaud();
      }
      return await readVerified(loader, offset, size, progress);
    }
    catch(e) {
      if(slow || !retrySlow) throw e;
      slow = true;
      loader = await retrySlow(e);
      return readVerified(loader, offset, size, progress);
    }
  }

  const table = await read(TABLE, TABLE_SIZE);
  const current = parsePartitions(table, limit);
  const previous = dataPartition(current, 0x82);

  async function keepStorage(fileArray) {
    if(previous && !previous.flags) {
      const block = await read(previous.offset, SECTOR);
      if(hasSpiffsMagic(block, previous.size)) return { eraseAll: false, fileArray };
    }
    const action = await review({ mac, warning: true, appOnly: !target, damaged: [] });
    if(action === 'erase') {
      if(!target) throw new Error(MERGED_REQUIRED);
      return erase;
    }
    return action === 'continue' ? { eraseAll: false, fileArray } : null;
  }

  if(!target) return keepStorage(appUpdate(image, current, loader.chip));
  const next = target.entries;
  const storage = dataPartition(next, 0x82);
  if(paired && current.length === next.length && next.every((p, i) => samePartition(p, current[i]))) {
    return keepStorage(target.update);
  }

  let reason;
  if(!current.length) {
    reason = 'No partition table was found. For a new device, choose Erase device to install the firmware.';
  }
  else if(!previous || !storage || previous.flags || storage.flags) {
    reason = 'The device and firmware need compatible, unencrypted SPIFFS storage.';
  }
  else if(!samePartition(dataPartition(next, 2), dataPartition(current, 2))) {
    reason = 'The settings partition (NVS) changed or is missing.';
  }
  else if(samePartition(previous, storage)) {
    return keepStorage(target.full);
  }

  let backup;
  let damaged = [];
  let rebuilt;
  if(previous && !previous.flags) {
    onReadProgress?.(0);
    const raw = await read(previous.offset, previous.size, true);
    backup = rawBackup([table, raw]);
    if(!reason) {
      try {
        ({ image: rebuilt, damaged, reason } = rebuildStorage(raw, storage.size, stock));
      }
      catch(e) {
        reason = e.message;
      }
    }
  }

  const action = await review({ mac, backup, reason, stock, damaged });
  if(action === 'erase') return erase;
  if(action !== 'keep' || !rebuilt) return null;
  return {
    eraseAll: false,
    fileArray: migrationWrites(target.full, previous, storage, rebuilt),
    migration: {
      firmware: image, table: image.subarray(TABLE, TABLE + TABLE_SIZE),
      offset: storage.offset, size: storage.size, rebuilt,
      backup: new Uint8Array(await backup.arrayBuffer()), damaged, stock,
    },
  };
}

function migrationWrites(full, previous, storage, data) {
  const writes = [{ address: storage.offset, data }, ...full.slice(0, -1)];
  // Preserve the old storage until all nonoverlapping writes verify. Commit the table last.
  const overlaps = w => w.address < previous.offset + previous.size && previous.offset < w.address + w.data.length;
  return [...writes.filter(w => !overlaps(w)), ...writes.filter(overlaps), full.at(-1)];
}
