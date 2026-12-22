import { flashMd5, hex } from './flash-md5.js';

export const TABLE = 0x8000;
export const TABLE_SIZE = 0xc00;
export const SECTOR = 4096;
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
      if(i + 32 >= bytes.length || !bytes.subarray(i + 32).every(b => b === 0xff)) {
        throw new Error('Invalid partition table terminator after checksum.');
      }
      return entries.sort((a, b) => a.offset - b.offset);
    }
    if(magic === 0xffff) {
      if(!bytes.subarray(i).every(b => b === 0xff)) throw new Error('Invalid partition table terminator.');
      return entries.sort((a, b) => a.offset - b.offset);
    }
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
  throw new Error('Missing partition table terminator.');
}

// The erased OTA selector boots the factory app first, then ota_0.
function bootApp(entries) {
  for(const subtype of [0, 0x10]) {
    const matches = entries.filter(e => e.type === 0 && e.subtype === subtype);
    if(matches.length > 1) throw new Error('Ambiguous app partition.');
    if(matches.length) return matches[0];
  }
  throw new Error('No factory or ota_0 app partition was found.');
}

function otaReset(entries) {
  const ota = entries.filter(e => e.type === 1 && e.subtype === 0);
  if(!ota.length) return [];
  if(ota.length !== 1 || ota[0].flags) throw new Error('Unsupported OTA data partition.');
  return [{ address: ota[0].offset, data: new Uint8Array(ota[0].size).fill(0xff) }];
}

function imageLength(bytes, chip, kind) {
  const invalid = new Error(`Invalid or truncated ${kind} image. Nothing was written.`);
  if(bytes.length < 24 || bytes[0] !== 0xe9 || !bytes[1] || bytes[1] > 16 || bytes[23] > 1) throw invalid;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if(view.getUint16(12, true) !== chip.IMAGE_CHIP_ID) {
    throw new Error(`The ${kind} image is for a different chip. Nothing was written.`);
  }
  let end = 24;
  for(let i = 0; i < bytes[1]; i++) {
    if(end + 8 > bytes.length) throw invalid;
    end += 8 + view.getUint32(end + 4, true);
  }
  // The checksum ends a 16-byte block, followed by an optional SHA-256 digest.
  end = Math.ceil((end + 1) / 16) * 16 + bytes[23] * 32;
  if(end > bytes.length) throw invalid;
  return end;
}

export function appUpdate(image, entries, chip) {
  const app = bootApp(entries);
  if(image.length > app.size) throw new Error('The app is too large for the current app partition.');
  imageLength(image, chip, 'app');
  return [{ address: app.offset, data: image }, ...otaReset(entries)];
}

export function mergedFirmware(image, chip, limit) {
  if(image.length > limit) throw new Error('Firmware is too large for this device.');
  const entries = parsePartitions(image.subarray(TABLE, TABLE + TABLE_SIZE), limit);
  const app = bootApp(entries);
  imageLength(image.subarray(chip.BOOTLOADER_FLASH_OFFSET, TABLE), chip, 'bootloader');
  const apps = [];
  for(const entry of entries.filter(e => e.type === 0)) {
    const { offset, size } = entry;
    const bytes = image.subarray(offset, offset + size);
    if(entry !== app && bytes.every(b => b === 0xff)) continue;
    const length = imageLength(bytes, chip, 'app');
    apps.push({ address: offset, data: bytes.subarray(0, length) });
  }
  const ota = otaReset(entries);
  const update = [apps.find(e => e.address === app.offset), ...ota];
  const full = [
    ...apps, ...ota,
    { address: 0, data: image.subarray(0, TABLE) },
    { address: TABLE, data: image.subarray(TABLE, TABLE + SECTOR) },
  ];
  return { entries, update, full };
}
