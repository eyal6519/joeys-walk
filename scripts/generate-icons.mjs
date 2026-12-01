import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

/**
 * Generates the PWA icons with no image dependency: Joey's head, in cream on
 * the poodle-brown brand, rasterised at 4x and box-downsampled for
 * anti-aliasing, then encoded as a PNG by hand (zlib + CRC32).
 *
 * The mark is the same poodle head the interface draws, reduced to the shapes
 * that survive at 48px: topknot, ears, head, and three cut-outs for the eyes
 * and nose.
 *
 * Run with `node scripts/generate-icons.mjs`; output goes to apps/web/public/icons.
 */

const BRAND = [169, 113, 63]; // --color-brand #a9713f
const CREAM = [255, 246, 232]; // --color-joey-cream

// Geometry in 512-space, scaled to each icon size.
const HEAD = { cx: 256, cy: 264, r: 118 };
const TOPKNOT = [
  { cx: 200, cy: 152, r: 44 },
  { cx: 256, cy: 132, r: 52 },
  { cx: 312, cy: 152, r: 44 },
];
const EARS = [
  { cx: 150, cy: 302, rx: 48, ry: 96 },
  { cx: 362, cy: 302, rx: 48, ry: 96 },
];
const EYES = [
  { cx: 214, cy: 252, r: 15 },
  { cx: 298, cy: 252, r: 15 },
];
const NOSE = { cx: 256, cy: 306, rx: 17, ry: 12 };

const SS = 4; // supersampling factor

function inCircle(px, py, c) {
  return (px - c.cx) ** 2 + (py - c.cy) ** 2 <= c.r ** 2;
}

function inEllipse(px, py, e) {
  const dx = (px - e.cx) / e.rx;
  const dy = (py - e.cy) / e.ry;
  return dx * dx + dy * dy <= 1;
}

function coverage(x, y, scale) {
  let hits = 0;
  for (let sy = 0; sy < SS; sy += 1) {
    for (let sx = 0; sx < SS; sx += 1) {
      const px = (x + (sx + 0.5) / SS) / scale;
      const py = (y + (sy + 0.5) / SS) / scale;
      const body =
        inCircle(px, py, HEAD) ||
        TOPKNOT.some((t) => inCircle(px, py, t)) ||
        EARS.some((e) => inEllipse(px, py, e));
      const hole = EYES.some((e) => inCircle(px, py, e)) || inEllipse(px, py, NOSE);
      if (body && !hole) hits += 1;
    }
  }
  return hits / (SS * SS);
}

function render(size) {
  const scale = size / 512;
  const raw = Buffer.alloc(size * (size * 3 + 1));
  let offset = 0;
  for (let y = 0; y < size; y += 1) {
    raw[offset] = 0; // PNG filter: none
    offset += 1;
    for (let x = 0; x < size; x += 1) {
      const a = coverage(x, y, scale);
      for (let c = 0; c < 3; c += 1) {
        raw[offset] = Math.round(BRAND[c] * (1 - a) + CREAM[c] * a);
        offset += 1;
      }
    }
  }
  return raw;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([length, typeBuf, data, crc]);
}

function png(size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(render(size), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../apps/web/public/icons');
mkdirSync(outDir, { recursive: true });
for (const size of [180, 192, 512]) {
  const file = resolve(outDir, `icon-${size}.png`);
  writeFileSync(file, png(size));
  process.stdout.write(`wrote ${file}\n`);
}
