// ESP-IDF / mkspiffs arduino-esp32. All IDs and page references are
// little-endian uint16s. Each block starts with one object lookup page.
const BLOCK = 4096;
const PAGE = 256;
const PAGES = BLOCK / PAGE;
const INDEX = 0x8000;
const HEADER = 5; // object ID, span, flags
const PAYLOAD = PAGE - HEADER;
const NAME = 13; // header + padding + uint32 size + type
const NAME_LENGTH = 32;
const META_LENGTH = 4;
const FIRST = NAME + NAME_LENGTH + META_LENGTH; // unaligned
const NEXT = 8;
const FIRST_COUNT = Math.floor((PAGE - FIRST) / 2);
const NEXT_COUNT = (PAGE - NEXT) / 2;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function blocks(size) {
  if(!Number.isInteger(size / BLOCK) || size < 3 * BLOCK || size > 65536 * PAGE) {
    throw new Error('Unsupported SPIFFS size.');
  }
  return size / BLOCK;
}

// SPIFFS_USE_MAGIC_LENGTH includes the number of blocks remaining.
function magic(count, block) {
  return (0x20140529 ^ PAGE ^ (count - block)) & 0xffff;
}

export function spiffsUsage(files, size) {
  // Reserve two whole blocks for SPIFFS garbage collection.
  const capacity = (blocks(size) - 2) * (PAGES - 1);
  let used = 0;
  for(const file of files) {
    const pages = Math.ceil((file.data?.length ?? file.size) / PAYLOAD);
    used += 1 + pages + Math.max(0, Math.ceil((pages - FIRST_COUNT) / NEXT_COUNT));
  }
  return { used, capacity };
}

function check(ok) {
  if(!ok) throw new Error('SPIFFS is damaged or uses an unsupported format.');
}

// Keep listing separate from reading. A broken span in one file shouldn't
// prevent recovery of other files, or block dropping a regenerable file.
export function listSpiffs(image) {
  const count = blocks(image.length);
  const view = new DataView(image.buffer, image.byteOffset, image.byteLength);
  const word = at => view.getUint16(at, true);
  const indexes = new Map();
  const dataPages = new Map();

  // Rewrites relocate pages. Follow only live lookup entries, then use
  // the object's own index to find each data span in logical order.
  for(let block = 0; block < count; block++) {
    const base = block * BLOCK;
    check(word(base + PAGE - 4) === magic(count, block));
    for(let slot = 1; slot < PAGES; slot++) {
      const id = word(base + (slot - 1) * 2);
      if(id === 0 || id === 0xffff) continue; // deleted or free
      const at = base + slot * PAGE;
      const flags = image[at + 4];
      if(!(flags & 0x80) || !(flags & 0x40)) continue; // deleted page or object
      check(word(at) === id && (flags & 7) === (id & INDEX ? 0 : 4));
      const span = word(at + 2);
      if(id & INDEX) {
        const object = id & ~INDEX;
        if(!indexes.has(object)) indexes.set(object, new Map());
        const spans = indexes.get(object);
        // Multiple live indexes for the same span can survive a failed
        // rewrite. There is no generation number to choose between them.
        spans.set(span, spans.has(span) ? null : at);
      }
      else {
        dataPages.set(at / PAGE, { id, span });
      }
    }
  }

  function read(id, spans, size) {
    check(size <= dataPages.size * PAYLOAD);
    const data = new Uint8Array(size);
    let index = 0;
    let pointer = spans.get(0) + FIRST;
    for(let span = 0; span * PAYLOAD < size; span++) {
      if(pointer + 2 > spans.get(index) + PAGE) {
        index++;
        if(spans.get(index) === null) {
          throw new Error('A file has conflicting SPIFFS indexes. Save the backup and cancel to preserve the original data.');
        }
        check(spans.get(index) != null);
        pointer = spans.get(index) + NEXT;
      }
      const page = word(pointer);
      const entry = dataPages.get(page);
      check(entry?.id === id && entry.span === span);
      const start = page * PAGE + HEADER;
      const length = Math.min(PAYLOAD, size - span * PAYLOAD);
      data.set(image.subarray(start, start + length), span * PAYLOAD);
      pointer += 2;
    }
    return data;
  }

  const files = [];
  const names = new Set();
  for(const [id, spans] of indexes) {
    const header = spans.get(0);
    check(header != null && image[header + 12] === 1);
    const raw = image.subarray(header + NAME, header + NAME + NAME_LENGTH);
    const end = raw.indexOf(0);
    check(end > 0);
    const name = decoder.decode(raw.subarray(0, end));
    check(name.startsWith('/') && !names.has(name));
    names.add(name);

    const stored = view.getUint32(header + 8, true);
    const size = stored === 0xffffffff ? 0 : stored; // newly created empty file
    files.push({ name, size, read: () => read(id, spans, size) });
  }
  return files;
}

export function readSpiffs(image) {
  return listSpiffs(image).map(({ name, read }) => ({ name, data: read() }));
}

export function writeSpiffs(files, size) {
  const { used, capacity } = spiffsUsage(files, size);
  if(used > capacity || files.length >= 0x7fff) throw new Error('Files exceed SPIFFS capacity.');
  const image = new Uint8Array(size).fill(0xff);
  const view = new DataView(image.buffer);
  const put = (at, value) => view.setUint16(at, value, true);
  const count = blocks(size);
  for(let block = 0; block < count; block++) {
    const end = block * BLOCK + PAGE;
    put(end - 4, magic(count, block));
    put(end - 2, 0); // erase count
  }

  let page = 0;
  function allocate(id, span) {
    if(page % PAGES === 0) page++;
    const slot = page % PAGES;
    const at = page++ * PAGE;
    put(at - slot * PAGE + (slot - 1) * 2, id);
    put(at, id);
    put(at + 2, span);
    image[at + 4] = id & INDEX ? 0xf8 : 0xfc; // used, finalized, live
    return at;
  }

  const names = new Set();
  let id = 0;
  for(const { name, data } of files) {
    const bytes = encoder.encode(name);
    check(name.startsWith('/') && !name.includes('\0') && bytes.length < NAME_LENGTH && !names.has(name));
    names.add(name);
    id++;
    let index = 0;
    let at = allocate(id | INDEX, index);
    image.fill(0, at + HEADER, at + 8);
    view.setUint32(at + 8, data.length || 0xffffffff, true);
    image[at + 12] = 1; // file
    image.fill(0, at + NAME, at + NAME + NAME_LENGTH);
    image.set(bytes, at + NAME);

    let pointer = at + FIRST;
    for(let span = 0; span * PAYLOAD < data.length; span++) {
      if(pointer + 2 > at + PAGE) {
        at = allocate(id | INDEX, ++index);
        pointer = at + NEXT;
      }
      const start = allocate(id, span);
      put(pointer, start / PAGE);
      pointer += 2;
      image.set(data.subarray(span * PAYLOAD, (span + 1) * PAYLOAD), start + HEADER);
    }
  }
  return image;
}
