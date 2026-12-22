// node scripts/test-spiffs.mjs [path-to-mkspiffs]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { listSpiffs, readSpiffs, recoverSpiffs, spiffsUsage, writeSpiffs } from '../js/spiffs.js';

const mkspiffs = process.argv[2] ?? join(homedir(), '.platformio/packages/tool-mkspiffs/mkspiffs_espressif32_arduino');
const sizes = [0x20000, 0x60000, 0x160000];
const files = [
  ['/identity/_main.id', 96], ['/zero', 0], ['/one', 251], ['/bl/abcdef', 252],
  ['/prefs.json', 543], ['/multi', 61000], ['/123456789012345678901234567890', 1],
].map(([name, length]) => ({
  name, data: Uint8Array.from({ length }, (_, i) => (i * 37 + (i >> 8)) & 255),
}));

function manifest(files) {
  return files.map(({ name, data }) => [
    name, data.length, createHash('sha256').update(data).digest('hex'),
  ]).sort();
}

const expected = manifest(files);
for(const size of [...sizes, 0x360000]) {
  const image = writeSpiffs(files, size);
  assert.deepEqual(manifest(readSpiffs(image)), expected);
  assert.throws(() => readSpiffs(image.subarray(4096)), /SPIFFS/);
  assert.throws(() => readSpiffs(image.subarray(0, size - 4096)), /SPIFFS/);
}
assert.throws(() => writeSpiffs(files, 0x4000), /capacity/);
assert.throws(() => writeSpiffs([...files, files[0]], sizes[0]));
assert.throws(() => writeSpiffs([{ name: '/' + 'é'.repeat(16), data: new Uint8Array() }], sizes[0]));
for(const [n, indexes] of [[0, 1], [103, 1], [104, 2], [227, 2], [228, 3]]) {
  const data = new Uint8Array(n * 251);
  assert.equal(spiffsUsage([{ data }], sizes[0]).used, n + indexes);
  const single = [{ name: '/test', data }];
  assert.deepEqual(readSpiffs(writeSpiffs(single, sizes[0])), single);
}

// Simulate a used filesystem. Delete the second file, relocate the first
// header and replace its data at noncontiguous physical pages.
const used = writeSpiffs([files[0], files[2]], sizes[0]);
const view = new DataView(used.buffer);
function relocate(from, to) {
  used.copyWithin(to * 256, from * 256, (from + 1) * 256);
  used.copyWithin((to - 1) * 2, (from - 1) * 2, from * 2);
}
relocate(1, 13);
relocate(2, 7);
view.setUint16(13 * 256 + 49, 7, true);
used[7 * 256 + 5] = 123;
for(let p = 1; p <= 4; p++) {
  view.setUint16((p - 1) * 2, 0, true);
  used[p * 256 + 4] &= 0x7f;
}
assert.deepEqual(readSpiffs(used), [{ name: files[0].name, data: files[0].data.with(0, 123) }]);
view.setUint16(13 * 256 + 49, 2, true);
assert.throws(() => readSpiffs(used), /SPIFFS/);
assert.equal(listSpiffs(used)[0].size, 96);

for(const corrupt of [
  v => v.setUint16(0, 0xffff, true),
  v => v.setUint16(0, 0, true),
  v => v.setUint16(0, 1, true),
  v => v.setUint32(256 + 8, 251, true),
  v => v.setUint32(256 + 8, 542, true),
  v => v.setUint32(256 + 8, 1004, true),
]) {
  const raw = writeSpiffs([files[4], files[0]], sizes[0]);
  corrupt(new DataView(raw.buffer));
  assert.deepEqual(recoverSpiffs(raw), { files: [files[0]], damaged: ['/prefs.json'] });
}

// Failed rewrites can leave multiple live continuation pages. Listing
// still works, but choosing one could silently mix file revisions.
const conflict = writeSpiffs([files[5], files[0]], sizes[0]);
const span = 111; // 1 header + 103 data pages, skipping each block's lookup
const duplicate = 511;
assert.equal(conflict[span * 256 + 4], 0xf8);
conflict.copyWithin(duplicate * 256, span * 256, (span + 1) * 256);
const conflictView = new DataView(conflict.buffer);
conflictView.setUint16(31 * 4096 + 28, 0x8001, true);
const [ambiguous, good] = listSpiffs(conflict);
assert.equal(ambiguous.size, 61000);
assert.throws(ambiguous.read, /conflicting SPIFFS indexes/);
assert.deepEqual(good.read(), files[0].data);
console.log('ok: SPIFFS round trips, capacity, rewrites, deletions and invalid references');

if(!existsSync(mkspiffs) && !process.argv[2]) {
  console.log('skip: install PlatformIO tool-mkspiffs or pass the path to mkspiffs for interoperability tests');
}
else {
  const work = mkdtempSync(join(tmpdir(), 'spiffs-'));
  try {
    for(const { name, data } of files) {
      const path = join(work, 'input', name);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, data);
    }
    for(const size of sizes) {
      const run = args => execFileSync(mkspiffs, [...args, '-b', '4096', '-p', '256', '-s', String(size), 'image.bin'], { cwd: work });
      run(['-c', 'input']);
      assert.deepEqual(manifest(readSpiffs(readFileSync(join(work, 'image.bin')))), expected);
      writeFileSync(join(work, 'image.bin'), writeSpiffs(files, size));
      const dir = join(work, String(size));
      mkdirSync(dir);
      run(['-u', String(size)]);
      const unpacked = readdirSync(dir, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile());
      assert.equal(unpacked.length, files.length);
      assert.deepEqual(manifest(files.map(({ name }) => ({ name, data: readFileSync(join(dir, name)) }))), expected);
      console.log('ok: mkspiffs create and unpack at', size, 'bytes');
    }
  }
  finally {
    rmSync(work, { recursive: true, force: true });
  }
}
