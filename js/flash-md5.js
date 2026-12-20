// ESP serial stub integrity checks (readFlash, writeFlash and partition
// tables). Web Crypto doesn't expose MD5. Inputs are flash bytes, or the
// binary string supplied by esptool-js's calculateMD5Hash callback.
const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
const constants = Int32Array.from({ length: 64 }, (_, i) => Math.abs(Math.sin(i + 1)) * 2 ** 32);

export function hex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

export function flashMd5(input) {
  const padded = new Uint8Array(Math.ceil((input.length + 9) / 64) * 64);
  if(typeof input === 'string') {
    for(let i = 0; i < input.length; i++) padded[i] = input.charCodeAt(i);
  }
  else padded.set(input);
  padded[input.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, input.length * 8, true); // ESP images are <512 MiB
  const state = new Int32Array([0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]);
  for(let start = 0; start < padded.length; start += 64) {
    let [a, b, c, d] = state;
    for(let i = 0; i < 64; i++) {
      let f, g;
      if(i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      }
      else if(i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      }
      else if(i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      }
      else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }
      const sum = a + f + constants[i] + view.getInt32(start + g * 4, true);
      const shift = shifts[(i >> 4) * 4 + (i & 3)];
      a = d;
      d = c;
      c = b;
      b = (b + ((sum << shift) | (sum >>> (32 - shift)))) | 0;
    }
    state[0] += a;
    state[1] += b;
    state[2] += c;
    state[3] += d;
  }
  for(let i = 0; i < 4; i++) view.setInt32(i * 4, state[i], true);
  return hex(padded.subarray(0, 16));
}
