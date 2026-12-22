// node scripts/test-repartition.mjs
import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { ESPLoader } from '../lib/esp32.js';
import { compile } from '../lib/vue.min.js';
import { flashMd5 } from '../js/flash-md5.js';
import { hasMergedLayout, parsePartitions, rebuildStorage } from '../js/repartition.js';
import { readSpiffs, writeSpiffs } from '../js/spiffs.js';

globalThis.location = { host: 'localhost', search: '' };
const { flashEsp32, writeEsp32, pickFlashFile, esp32Address } = await import('../js/flash.js');

// Render the actual review in Node so an omitted warning or a misplaced
// Keep button is caught even when the planner returns the right files.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const article = html.match(/<article v-else-if="migration">[\s\S]*?<\/article>/)[0];
const renderReview = compile(article.replace('v-else-if', 'v-if'), { decodeEntities: s => s });
function visibleText(node) {
  if(typeof node === 'string') return node;
  if(Array.isArray(node)) return node.map(visibleText).join(' ');
  return node?.children ? visibleText(node.children) : '';
}

const digest = bytes => createHash('md5').update(bytes).digest();
for(const n of [0, 1, 55, 56, 63, 64, 65, 256, 0xc00, 0x360000]) {
  const data = Buffer.alloc(n, 0xdb);
  const expected = digest(data).toString('hex');
  assert.equal(flashMd5(data), expected);
  assert.equal(flashMd5(data.toString('latin1')), expected);
}

const stock = { slot: 0x140000, offset: 0x290000, size: 0x160000 };
const min = { slot: 0x1e0000, offset: 0x3d0000, size: 0x20000 };
const companion = { slot: 0x1c0000, offset: 0x390000, size: 0x60000 };
const station = { slot: 0x640000, offset: 0xc90000, size: 0x360000 };

function table({ slot, offset, size, nvsSize = 0x5000, ota = 0xe000, extra = [] }, checksum = true) {
  const buf = Buffer.alloc(0xc00, 0xff);
  let i = 0;
  for(const [type, subtype, address, length, label] of [
    [1, 2, 0x9000, nvsSize, 'nvs'],
    [1, 0, ota, 0x2000, 'otadata'],
    [0, 16, 0x10000, slot, 'app0'],
    [0, 17, 0x10000 + slot, slot, 'app1'],
    [1, 0x82, offset, size, 'spiffs'],
    [1, 3, offset + size, 0x10000, 'coredump'],
    ...extra,
  ]) {
    buf.fill(0, i, i + 32);
    buf.set([0xaa, 0x50, type, subtype], i);
    buf.writeUInt32LE(address, i + 4);
    buf.writeUInt32LE(length, i + 8);
    buf.write(label, i + 12);
    i += 32;
  }
  if(checksum) {
    buf.writeUInt16LE(0xebeb, i);
    buf.set(digest(buf.subarray(0, i)), i + 16);
  }
  return buf;
}

assert.deepEqual(parsePartitions(table(stock)), parsePartitions(table(stock, false)));
assert.equal(parsePartitions(table(station))[4].offset, 0xc90000);
assert.throws(() => parsePartitions(table(min).subarray(1)), /Incomplete/);
assert.throws(() => parsePartitions(table(min).fill(0, 0, 2)), /Invalid/);
assert.throws(() => parsePartitions(table(min).fill(0, 12, 15)), /checksum/);
assert.throws(() => parsePartitions(table(min).fill(0, 224, 225)), /terminator/);
assert.throws(() => parsePartitions(table({ ...min, offset: 0x300000 })), /overlapping/);
assert.throws(() => parsePartitions(table(station), 0x400000), /large/);
assert.deepEqual(parsePartitions(Buffer.alloc(0xc00, 0xff)), []);

const pair = [{ type: 'flash-update' }, { type: 'flash-wipe' }];
assert.equal(esp32Address(pickFlashFile(pair, { esp32: true, checkLayout: true })), 0);
assert.equal(esp32Address(pickFlashFile(pair, { esp32: true, wipe: true })), 0);
assert.equal(esp32Address(pickFlashFile(pair, { esp32: true })), 0x10000);
assert.equal(esp32Address({ file: { name: 'custom-merged.bin' } }), 0);

const files = [
  ['/identity/_main.id', 96], ['/contacts3', 31464], ['/bl/hash', 110], ['/mqtt.json', 1238],
  ['/prefs.json', 543], ['/acl', 33], ['/web_auth', 13], ['/bl2/keep', 15],
].map(([name, n]) => ({ name, data: Uint8Array.from({ length: n }, (_, i) => i * 13) }));
// MeshCore's serializer writes bare keys, which strict JSON rejects.
files[4].data = new TextEncoder().encode(`{name:"test",radio:{freq:910.525,sf:7},custom:{note:"${'a'.repeat(480)}"}}`);

function blockedBy(source) {
  const result = rebuildStorage(writeSpiffs(source, min.size), companion.size);
  assert.equal(result.image, undefined);
  return result.reason;
}
assert.match(blockedBy([files[4]]), /identity.*missing/);
for(const n of [0, 95, 97]) {
  assert.match(blockedBy([{ name: files[0].name, data: new Uint8Array(n) }, files[4]]), /96 bytes/);
}
assert.match(blockedBy([files[0], { name: '/prefs.json', data: Uint8Array.of(123) }]), /unreadable/);
for(const name of ['/com_prefs', '/node_prefs', '/new_prefs']) {
  const legacy = { name, data: Uint8Array.of(1) };
  assert.match(blockedBy([legacy]), /identity.*missing/);
  assert.match(blockedBy([files[0], { name, data: new Uint8Array() }]), /empty/);
  const raw = writeSpiffs([legacy, files[0]], min.size);
  assert.ok(rebuildStorage(raw, companion.size).image);
  raw.fill(0xff, 0, 2);
  assert.match(rebuildStorage(raw, companion.size).reason, /preferences/);
}

const mac = 'a1:b2:c3:d4:e5:f6';
const chip = { BOOTLOADER_FLASH_OFFSET: 0, IMAGE_CHIP_ID: 9, readMac: async () => mac };
function espImage(size = 0x2000) {
  const bytes = Buffer.alloc(size, 0x86);
  bytes.fill(0, 0, 32);
  bytes.set([0xe9, 1]);
  bytes.writeUInt16LE(chip.IMAGE_CHIP_ID, 12);
  bytes[23] = 1;
  bytes.writeUInt32LE(size - 32 - 16 - 32, 28);
  return bytes;
}
function merged(layout, padded) {
  const image = Buffer.alloc(padded ? layout.offset + layout.size : 0x12000, 0xff);
  image.set(table(layout), 0x8000);
  image.set(espImage(), 0);
  image.set(espImage(), 0x10000);
  return image;
}

assert.equal(await hasMergedLayout(new Blob([merged(companion)])), true);
assert.equal(await hasMergedLayout(new Blob([merged(companion).subarray(0, 0x10000)])), true);
assert.equal(await hasMergedLayout(new Blob([merged(companion, true).subarray(0x10000)])), false);

async function run(from, to, options = {}) {
  const image = options.image ?? (options.address ? espImage() : merged(to, options.padded));
  const before = options.table ?? table(from);
  const raw = options.raw ?? writeSpiffs(files, from.size);
  const events = [];
  const progress = [];
  const loader = {
    chip: { ...chip, readMac: async () => options.mac ?? mac },
    getFlashSize: async () => 16384,
    async changeBaud() {
      assert.equal(this.baudrate, 921600);
      events.push('baud');
    },
    async readFlash(offset, size, update) {
      if(options.noRead) assert.fail('unexpected flash read');
      events.push(offset);
      const start = offset - from.offset;
      const data = offset === 0x8000 ? before : raw.subarray(start, start + size);
      assert.equal(size, data.length);
      update?.(data, size, size);
      this.transport.hash = digest(data);
      if(options.badDigest === offset) this.transport.hash[0] ^= 1;
      return data;
    },
    transport: { async *read() { yield this.hash; } },
    async writeFlash(opts) {
      if(options.noWrite) assert.fail('unexpected flash write');
      events.push('write');
      this.writes = opts.fileArray.map(({ address, data }, i) => {
        const bytes = Buffer.from(data, 'latin1');
        assert.equal(opts.calculateMD5Hash(data), digest(bytes).toString('hex'));
        opts.reportProgress(i, 0, 1);
        opts.reportProgress(i, 1, 1);
        options.verifyWrite?.(address, bytes);
        return { address, bytes };
      });
      this.erase = opts.eraseAll;
    },
  };
  const written = await writeEsp32(loader, image, {
    eraseAll: false, paired: true, address: 0, migrations: new Map(), ...options,
    onProgress: n => progress.push(n),
    async review({ backup, reason, damaged, warning, resume, appOnly }) {
      events.push('review');
      assert.equal(loader.writes, undefined);
      assert.deepEqual(damaged, options.damaged ?? []);
      const text = visibleText(renderReview({ migration: { reason, warning, resume, appOnly, damaged, url: backup && 'blob:mock' } }, []));
      assert.equal(text.includes('Keep my data'), !reason && !resume && !warning);
      if(warning) {
        assert.match(text, /empty or damaged/);
        assert.match(text, /Continue anyway/);
        assert.equal(text.includes('Erase device'), !appOnly);
        assert.match(text, /Cancel/);
      }
      if(resume) {
        assert.match(text, /Resume interrupted migration/);
        assert.match(text, /Resume migration/);
        assert.doesNotMatch(text, /Erase device/);
      }
      assert.equal(text.includes('Save a backup first'), !!backup);
      // A blocked migration shows only its reason, so damaged files are listed when Keep is offered.
      for(const name of reason ? [] : damaged) {
        assert.match(text, new RegExp(name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + "\\s+is damaged and won't be kept"));
      }
      if(!reason && damaged.includes('/contacts3')) assert.match(text, /empty contact list/);
      if(options.reason) assert.match(reason, options.reason);
      else assert.equal(reason, undefined);
      if(options.noBackup || warning) assert.equal(backup, undefined);
      else assert.deepEqual(Buffer.from(await backup.arrayBuffer()), options.expectedBackup ?? Buffer.concat([before, raw]));
      return options.action ?? 'keep';
    },
  });
  assert.equal(written, !!loader.writes);
  assert.ok(progress.every((n, i) => n < 100 && (i === 0 || n >= progress[i - 1])));
  return { events, writes: loader.writes, erase: loader.erase };
}

for(const [from, to, isStock] of [
  [min, companion, false], [stock, min, false], [min, stock, true],
  [stock, station, false], [station, stock, true],
]) {
  const padded = to === companion;
  const { events, writes, erase } = await run(from, to, { stock: isStock, padded });
  const reads = Array.from({ length: Math.ceil(from.size / 0x20000) }, (_, i) => from.offset + i * 0x20000);
  assert.deepEqual(events, [0x8000, 'baud', ...reads, 'review', 'write']);
  assert.equal(erase, false);
  const overlap = to.offset < from.offset + from.size && from.offset < to.offset + to.size;
  assert.deepEqual(writes.map(w => w.address), overlap
    ? [0x10000, 0xe000, 0, to.offset, 0x8000] : [to.offset, 0x10000, 0xe000, 0, 0x8000]);
  const at = address => writes.find(w => w.address === address).bytes;
  assert.equal(at(0).length, 0x8000);
  assert.deepEqual(at(0x8000).subarray(0, 0xc00), table(to));
  assert.equal(at(0x8000).length, 4096);
  assert.deepEqual(at(0x10000), espImage());
  assert.deepEqual(at(0xe000), Buffer.alloc(0x2000, 0xff));
  assert.equal(at(to.offset).length, to.size);
  // Stock firmware ignores /mqtt.json, so it is kept for a later return to observer builds.
  assert.deepEqual(readSpiffs(at(to.offset)), files.filter(f => !f.name.startsWith('/bl/')));
}

const update = await run(min, min);
assert.deepEqual(update.events, [0x8000, min.offset, 'write']);
assert.deepEqual(update.writes.map(w => w.address), [0x10000, 0xe000]);
assert.deepEqual((await run(min, min, { paired: false, padded: true })).writes.map(w => w.address), [0x10000, 0xe000, 0, 0x8000]);
assert.deepEqual((await run(min, stock, { address: 0x10000 })).events, [0x8000, min.offset, 'write']);
assert.deepEqual((await run(min, stock, { eraseAll: true })).events, ['write']);
const erased = await run(min, stock, { action: 'erase' });
assert.equal(erased.erase, true);
assert.deepEqual(erased.writes, [{ address: 0, bytes: merged(stock) }]);
assert.equal((await run(min, stock, { action: 'cancel' })).writes, undefined);

for(const path of [{}, { paired: false }, { address: 0x10000 }]) {
  const raw = new Uint8Array(min.size).fill(0xff);
  const cancel = await run(min, min, { ...path, raw, action: 'cancel' });
  assert.deepEqual(cancel.events, [0x8000, min.offset, 'review']);
  assert.equal((await run(min, min, { ...path, raw, action: 'keep' })).writes, undefined);
  assert.equal((await run(min, min, { ...path, raw, action: 'continue' })).erase, false);
  if(path.address) await assert.rejects(run(min, min, { ...path, raw, action: 'erase' }), /merged image/);
  else assert.equal((await run(min, min, { ...path, raw, action: 'erase' })).erase, true);
}

const expectedBackup = Buffer.concat([table(min), writeSpiffs(files, min.size)]);
const originalPlan = (await run(min, companion)).writes;
for(const failed of originalPlan) {
  const migrations = new Map();
  await assert.rejects(run(min, companion, {
    migrations,
    verifyWrite(address) {
      assert.ok(migrations.has(mac));
      if(address === failed.address) throw new Error('interrupted');
    },
  }), /interrupted/);
  const saved = structuredClone(migrations.get(mac));
  assert.deepEqual(Buffer.from(saved.backup), expectedBackup);
  assert.deepEqual(Buffer.from(saved.table), table(companion));
  assert.equal(saved.offset, companion.offset);
  assert.equal(saved.size, companion.size);
  assert.deepEqual(Buffer.from(saved.rebuilt), originalPlan.at(-2).bytes);
  const invalid = new Map([[mac, { ...saved, offset: 0x9000 }]]);
  await assert.rejects(run(companion, companion, {
    migrations: invalid, noRead: true, noWrite: true, action: 'resume',
  }), /inconsistent/);
  const restarted = new Map([[mac, saved]]);
  const other = await run(min, min, { migrations: restarted, mac: '01:23:45:67:89:ab' });
  assert.deepEqual(other.events, update.events);
  const retry = { migrations: restarted, expectedBackup, noRead: true };
  const canceled = await run(companion, companion, { ...retry, action: 'cancel' });
  assert.deepEqual(canceled.events, ['review']);
  assert.ok(restarted.has(mac));
  const resumed = await run(companion, stock, {
    ...retry, address: 0x10000, eraseAll: true, action: 'resume',
    verifyWrite() { assert.ok(restarted.has(mac)); },
  });
  assert.deepEqual(resumed.events, ['review', 'write']);
  assert.deepEqual(resumed.writes, originalPlan);
  assert.equal(resumed.erase, false);
  assert.equal(restarted.size, 0);
}
await assert.rejects(run(min, companion, {
  migrations: { get() {}, async set() { throw new Error('quota exceeded'); } }, noWrite: true,
}), /quota exceeded/);
for(const mac of ['00:00:00:00:00:00', 'ff:ff:ff:ff:ff:ff', 'unknown']) {
  await assert.rejects(run(min, min, { mac, noRead: true, noWrite: true }), /identify the device/);
}

const gaps = {
  ...min, slot: 0x170000, nvsSize: 0x3000, ota: 0xc000,
  extra: [[1, 4, 0xe000, 0x1000, 'nvs_keys'], [1, 1, 0xf000, 0x1000, 'phy_init'],
    [1, 0x81, 0x300000, 0x10000, 'fat']],
};
const both = merged(gaps, true);
both.fill(0xaa, 0x9000, 0x10000);
both.fill(0xaa, 0x300000, 0x310000);
both.set(espImage(), 0x180000);
const bounded = await run(gaps, gaps, { paired: false, image: both });
assert.deepEqual(bounded.writes.map(w => [w.address, w.bytes.length]), [
  [0x10000, 0x2000], [0x180000, 0x2000], [0xc000, 0x2000], [0, 0x8000], [0x8000, 4096],
]);
for(const options of [{ image: both }, { address: 0x10000 }]) {
  const result = await run(gaps, gaps, options);
  assert.deepEqual(result.writes, [
    { address: 0x10000, bytes: espImage() },
    { address: 0xc000, bytes: Buffer.alloc(0x2000, 0xff) },
  ]);
}
await assert.rejects(run(min, min, { address: 0x10000, eraseAll: true }), /merged image/);
await assert.rejects(run(min, min, { address: undefined, eraseAll: true }), /merged image/);
await assert.rejects(run(min, min, { address: 0x10000, image: espImage(min.slot + 16) }), /too large/);
await assert.rejects(run(min, min, { address: 0x10000, image: espImage().fill(0, 0, 1) }), /Invalid/);
for(const eraseAll of [true, false]) {
  for(const end of [0x10000, 0x10001, 0x1001f, 0x11000, 0x11fff]) {
    await assert.rejects(run(min, min, { eraseAll, image: merged(min).subarray(0, end) }), /truncated app/);
  }
  for(const id of [12, 0x1000c]) {
    await assert.rejects(run(min, min, { eraseAll, image: merged(min).fill(5, id, id + 1) }), /different chip/);
  }
  const malformed = merged(min);
  malformed.writeUInt32LE(0xffffffff, 0x1001c);
  await assert.rejects(run(min, min, { eraseAll, image: malformed }), /truncated app/);
}

const tooBig = writeSpiffs([{ name: '/large', data: new Uint8Array(90000) }], stock.size);
for(const options of [
  { raw: tooBig, reason: /75%/ },
  { raw: new Uint8Array(stock.size), reason: /SPIFFS/ },
  { table: table({ ...stock, nvsSize: 0x4000 }), reason: /NVS/ },
  { table: Buffer.alloc(0xc00, 0xff), reason: /No partition/, noBackup: true },
]) {
  assert.equal((await run(stock, min, options)).writes, undefined);
}
assert.equal((await run(stock, min, { raw: tooBig, reason: /75%/, action: 'erase' })).erase, true);
for(const badDigest of [0x8000, min.offset]) {
  await assert.rejects(run(min, stock, { badDigest }), /verification failed/);
}
assert.match(rebuildStorage(writeSpiffs(Array.from({ length: 350 }, (_, i) =>
  ({ name: '/' + i, data: new Uint8Array() })), stock.size), min.size).reason, /75%/);

// Duplicate the contacts continuation page in an unused block, as can
// happen after a failed rewrite on a nearly full filesystem.
const conflict = writeSpiffs(files, min.size);
const view = new DataView(conflict.buffer);
const continuation = Array.from({ length: 512 }, (_, p) => p).find(p =>
  p % 16 && view.getUint16(p * 256, true) === 0x8002 && view.getUint16(p * 256 + 2, true) === 1);
assert.ok(continuation);
conflict.copyWithin(511 * 256, continuation * 256, (continuation + 1) * 256);
view.setUint16(31 * 4096 + 28, 0x8002, true);
const partial = await run(min, companion, { raw: conflict, damaged: ['/contacts3'] });
assert.equal(partial.erase, false);
assert.deepEqual(readSpiffs(partial.writes.at(-2).bytes),
  files.filter(f => !['/contacts3', '/bl/hash'].includes(f.name)));

// Corrupt two independent files. Even a huge bogus length must not
// count against the space available to the remaining files.
const mixed = writeSpiffs([files[5], files[6], files[0]], min.size);
const mixedView = new DataView(mixed.buffer);
mixedView.setUint32(256 + 8, 0xfffffffe, true);
mixedView.setUint16(3 * 256 + 49, 0xffff, true);
const recovered = await run(min, companion, { raw: mixed, damaged: ['/acl', '/web_auth'] });
assert.deepEqual(readSpiffs(recovered.writes.at(-2).bytes), [files[0]]);

for(const critical of [files[0], files[4]]) {
  const raw = writeSpiffs([critical, files[1]], min.size);
  new DataView(raw.buffer).setUint16(256 + 49, 0xffff, true);
  const blocked = await run(min, companion, {
    raw, damaged: [critical.name], reason: /identity or preferences/, action: 'keep',
  });
  assert.equal(blocked.writes, undefined);
}

// Exercise the actual bundled readFlash and compressed writeFlash loops.
// Simulate the stub's acknowledgments, trailing digest and MD5 responses.
const flash = Buffer.alloc(0x400000, 0xff);
flash.set(table(min), 0x8000);
flash.fill(0x51, 0x9000, 0xe000);
flash.set(writeSpiffs(files, min.size), min.offset);
const frames = [];
const loader = new ESPLoader({
  transport: {
    getInfo: () => 'mock',
    async *read() { yield frames.shift(); },
    async write() {},
  },
  terminal: { clean() {}, writeLine() {} },
});
loader.IS_STUB = true;
loader.chip = chip;
loader.getFlashSize = async () => 4096;
loader.changeBaud = async () => {};
loader.checkCommand = async (_, command, params) => {
  assert.equal(command, loader.ESP_READ_FLASH);
  const buf = Buffer.from(params);
  const offset = buf.readUInt32LE(0);
  const src = flash.subarray(offset, offset + buf.readUInt32LE(4));
  for(let i = 0; i < src.length; i += 4096) frames.push(src.subarray(i, i + 4096));
  frames.push(digest(src));
  return 0;
};
let dest, compressed;
loader.flashDeflBegin = async (_, length, address) => {
  dest = address;
  compressed = [];
  return Math.ceil(length / loader.FLASH_WRITE_SIZE);
};
loader.flashDeflBlock = async bytes => compressed.push(bytes);
loader.readReg = async () => flash.set(inflateSync(Buffer.concat(compressed)), dest);
loader.flashBegin = loader.flashDeflFinish = async () => {};
const verified = [];
loader.flashMd5sum = async (offset, length) => {
  verified.push(offset);
  return digest(flash.subarray(offset, offset + length)).toString('hex');
};
const opts = { address: 0, eraseAll: false, migrations: new Map(), review: async () => 'keep', onProgress() {} };
assert.ok(await writeEsp32(loader, merged(companion), opts));
assert.equal(frames.length, 0);
assert.deepEqual(verified, [0x10000, 0xe000, 0, companion.offset, 0x8000]);
assert.ok(flash.subarray(0x9000, 0xe000).every(b => b === 0x51));
assert.deepEqual(readSpiffs(flash.subarray(companion.offset, companion.offset + companion.size)),
  files.filter(f => !f.name.startsWith('/bl/')));
loader.flashMd5sum = async () => 'bad';
await assert.rejects(writeEsp32(loader, merged(companion), opts), /MD5/);

// A baud change closes and reopens Web Serial. Cancellation must unlock
// the second reader too, without entering the write loop.
const rates = [];
const port = {
  getInfo: () => ({}),
  async setSignals() {},
  async open({ baudRate }) {
    rates.push(baudRate);
    this.readable = new ReadableStream();
    this.writable = new WritableStream();
  },
  async close() {
    assert.ok(!this.readable.locked && !this.writable.locked);
    this.readable = this.writable = null;
  },
};
const cancelled = await flashEsp32(port, new Blob([merged(companion)]), {
  ...opts,
  terminal: { clean() {}, writeLine() {} },
  onLoader(l) {
    if(!l) return;
    l.chip = chip;
    l.main = () => l.transport.connect(115200);
    l.flashId = l.after = async () => {};
    l.getFlashSize = async () => 4096;
    l.command = async op => assert.equal(op, l.ESP_CHANGE_BAUDRATE);
    l.readFlash = async (offset, size) => {
      const data = offset === 0x8000 ? table(min) : writeSpiffs([], size);
      l.transport.read = async function*() { yield digest(data); };
      return data;
    };
    l.writeFlash = () => assert.fail('canceled flash wrote data');
  },
  review: async () => 'cancel',
});
assert.equal(cancelled, false);
assert.deepEqual(rates, [115200, 921600]);
assert.equal(port.readable, null);
console.log('ok: partition tables, file policy, capacity, backup, cancellation, bundled reads, writes and verification');

// Exercise the bundled baud transition and stream locks without a serial device.
async function testRetry(fault) {
  const migrations = new Map();
  const rates = [];
  const writes = [];
  const reads = [];
  const notices = [];
  let connects = 0;
  let released = false;
  const serial = {
    getInfo: () => ({}),
    async setSignals() {},
    async open({ baudRate }) {
      rates.push(baudRate);
      if(baudRate === 921600 && ['reopen', 'both'].includes(fault)) throw new Error('fast reopen failed');
      if(connects === 2 && fault === 'both') throw new Error('slow reopen failed');
      this.readable = new ReadableStream();
      this.writable = new WritableStream({
        write(bytes) {
          assert.deepEqual([...bytes], [192, 1, 219, 220, 192]);
          if(baudRate === 921600 && ['writer', 'twice'].includes(fault)) throw new Error('fast write failed');
          if(baudRate === 115200 && fault === 'twice') throw new Error('slow write failed');
        },
      });
    },
    async close() {
      assert.equal(this.readable.locked, false);
      assert.equal(this.writable.locked, false);
      this.readable = this.writable = null;
      if(fault === 'cleanup') throw new Error('cleanup failed');
    },
  };
  const attempt = flashEsp32(serial, new Blob([merged(companion)]), {
    ...opts, migrations, terminal: { clean() {}, writeLine() {} },
    onRetry: message => notices.push(message),
    onLoader(l) {
      if(!l) {
        released = true;
        return;
      }
      connects++;
      l.chip = connects === 2 && fault === 'swap' ? { ...chip, readMac: async () => 'aa:aa:aa:aa:aa:aa' } : chip;
      l.main = async () => {
        await l.transport.connect(115200);
        if(fault === 'cleanup') throw new Error('initial connection failed');
      };
      l.flashId = l.after = async () => {};
      l.getFlashSize = async () => 4096;
      l.command = async () => {
        if(fault === 'command') throw new Error('baud command failed');
      };
      l.readFlash = async (offset, size) => {
        reads.push([offset, l.baudrate]);
        if(fault === 'table' && connects === 1) throw new Error('failed table read');
        const data = offset === 0x8000 ? table(min) : writeSpiffs(files, size);
        const hash = digest(data);
        if(['digest', 'swap'].includes(fault) && l.baudrate === 921600) hash[0] ^= 1;
        l.transport.read = async function*() { yield hash; };
        return data;
      };
      l.writeFlash = async ({ fileArray }) => {
        assert.ok(migrations.has(mac));
        assert.deepEqual(fileArray.map(f => f.address), originalPlan.map(f => f.address));
        writes.push(l.baudrate);
        await l.transport.write(Uint8Array.of(1, 192));
      };
    },
  });
  if(fault === 'cleanup') await assert.rejects(attempt, /initial connection failed/);
  else if(fault === 'both') await assert.rejects(attempt, /fast reopen failed.*slow reopen failed/);
  else if(fault === 'swap') await assert.rejects(attempt, /device changed/);
  else if(fault === 'twice') await assert.rejects(attempt, /slow write failed/);
  else assert.equal(await attempt, true);
  assert.equal(released, true);
  assert.equal(serial.readable, null);
  assert.equal(migrations.size, fault === 'twice' ? 1 : 0);
  if(fault === 'cleanup') return;
  assert.equal(connects, 2);
  assert.deepEqual(notices, ['Retrying at a slower speed']);
  assert.deepEqual(rates, ['command', 'table'].includes(fault) ? [115200, 115200] : [115200, 921600, 115200]);
  if(['swap', 'both'].includes(fault)) assert.deepEqual(writes, []);
  else if(['writer', 'twice'].includes(fault)) {
    assert.deepEqual(writes, [921600, 115200]);
    assert.deepEqual(reads, [[0x8000, 115200], [min.offset, 921600]]);
  }
  else {
    assert.deepEqual(writes, [115200]);
    assert.deepEqual(reads.at(-1), [min.offset, 115200]);
  }
}
for(const fault of ['command', 'reopen', 'both', 'table', 'digest', 'swap', 'writer', 'twice', 'cleanup']) {
  await testRetry(fault);
}
console.log('ok: slow retry, device identity, error reporting and transport locks');

// Hold the download open and drive the actual Vue setup with a mock serial picker.
const { registerHooks } = await import('node:module');
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if(specifier.startsWith('/lib/')) return next(new URL('..' + specifier, import.meta.url).href, context);
    if(specifier === './serial.js') {
      return { shortCircuit: true, url: 'data:text/javascript,export const serialSupported=true,serialAPI={requestPort:async()=>({})}' };
    }
    if(specifier.startsWith('./flash.js?')) {
      const source = `export * from "${new URL('../js/flash.js', import.meta.url)}";
        export const flashEsp32 = (...args) => globalThis.mockFlash(...args);`;
      return { shortCircuit: true, url: 'data:text/javascript,' + encodeURIComponent(source) };
    }
    return next(specifier, context);
  },
});
const { createSetup } = await import('../js/app.js');
hooks.deregister();
location.pathname = '/';
globalThis.window = { addEventListener() {} };
globalThis.history = { replaceState() {}, pushState() {} };
const ui = createSetup({ staticPath: '', role: {} })();
ui.selected.device = { type: 'esp32', name: 'Mock' };
ui.selectFirmware({ title: 'Test', version: { v1: { files: [{ type: 'flash-wipe', name: 'test.bin' }] } } });
const choices = [];
globalThis.mockFlash = async (port, data, options) => {
  choices.push(options.eraseAll);
  await ui.flashDevice();
  return false;
};
for(const wipe of [false, true]) {
  const pending = Promise.withResolvers();
  let downloads = 0;
  globalThis.fetch = () => { downloads++; return pending.promise; };
  ui.selected.wipe = wipe;
  const attempt = ui.flashDevice();
  assert.equal(ui.flashing.active, true);
  ui.selected.wipe = !wipe;
  await ui.flashDevice();
  assert.equal(downloads, 1);
  pending.resolve(new Response(merged(min)));
  await attempt;
  assert.equal(ui.flashing.active, false);
}
assert.deepEqual(choices, [false, true]);
console.log('ok: flash selection is locked across download and device access');

let backupUrl;
globalThis.fetch = async () => new Response(merged(companion));
globalThis.mockFlash = async (port, data, options) => {
  const resume = !!backupUrl;
  const choice = options.review({ mac, resume, backup: new Blob([expectedBackup]), damaged: [] });
  const review = ui.migration.value;
  if(resume) assert.equal(review.url, backupUrl);
  backupUrl = review.url;
  review.choose(resume ? 'resume' : 'keep');
  assert.equal(await choice, resume ? 'resume' : 'keep');
  assert.equal(ui.flashing.backupUrl, backupUrl);
  if(!resume) throw new Error('write interrupted');
  options.onVerified(mac);
  return true;
};
await ui.flashDevice();
assert.equal(ui.flashing.error, 'write interrupted');
assert.deepEqual(Buffer.from(await resolveObjectURL(backupUrl).arrayBuffer()), expectedBackup);
await ui.retry();
await ui.flashDevice();
assert.equal(ui.flashing.error, '');
assert.equal(ui.flashing.backupUrl, '');
assert.equal(resolveObjectURL(backupUrl), undefined);
console.log('ok: backup link survives an interrupted write until verification');
