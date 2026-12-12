import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sizes = new Map();

// Reserve the actual image ratio before loading, without adding an image-processing dependency.
export function imageSize(src) {
  if (sizes.has(src)) return sizes.get(src);
  if (!src.startsWith('assets/') || src.includes('..')) return null;
  const file = path.join(root, src);
  if (!fs.existsSync(file)) return null;
  const bytes = fs.readFileSync(file);
  let size;
  if (src.endsWith('.svg')) {
    const viewBox = bytes.toString('utf8').match(/viewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/);
    if (viewBox) size = [Number(viewBox[1]), Number(viewBox[2])];
  } else if (bytes.length >= 24 && bytes.subarray(1, 4).toString() === 'PNG') {
    size = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  } else if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 8 < bytes.length && bytes[offset] === 0xff) {
      const marker = bytes[offset + 1];
      if (marker === 0xda || marker === 0xd9) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        size = [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)];
        break;
      }
      const length = bytes.readUInt16BE(offset + 2);
      if (length < 2) break;
      offset += length + 2;
    }
  }
  const valid = size?.every(n => Number.isFinite(n) && n > 0) ? size : null;
  sizes.set(src, valid);
  return valid;
}
