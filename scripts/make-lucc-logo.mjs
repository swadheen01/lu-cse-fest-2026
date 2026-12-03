// Builds transparent LUCC logos from assets/lucc logo black.jpg (white mark on dark):
//   public/partners/lucc-white.png  (for dark backgrounds)
//   public/partners/lucc-dark.png   (for light backgrounds)
// Usage: node scripts/make-lucc-logo.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets/lucc logo black.jpg');

const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const alpha = Buffer.alloc(width * height);
let minX = width, minY = height, maxX = 0, maxY = 0;
for (let i = 0; i < width * height; i++) {
  const l = 0.2126 * data[i * 3] + 0.7152 * data[i * 3 + 1] + 0.0722 * data[i * 3 + 2];
  const a = Math.max(0, Math.min(255, Math.round(((l - 45) / (225 - 45)) * 255)));
  alpha[i] = a;
  if (a > 24) {
    const x = i % width, y = (i / width) | 0;
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
}
const pad = 8;
const crop = { left: Math.max(0, minX - pad), top: Math.max(0, minY - pad) };
crop.width = Math.min(width, maxX + pad) - crop.left;
crop.height = Math.min(height, maxY + pad) - crop.top;

async function build(rgb, file) {
  const px = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    px[i * 4] = rgb[0]; px[i * 4 + 1] = rgb[1]; px[i * 4 + 2] = rgb[2]; px[i * 4 + 3] = alpha[i];
  }
  await sharp(px, { raw: { width, height, channels: 4 } }).extract(crop).png({ compressionLevel: 9 }).toFile(path.join(root, 'public/partners', file));
}
await build([255, 255, 255], 'lucc-white.png');
await build([15, 23, 42], 'lucc-dark.png');
console.log('LUCC logo', crop.width, 'x', crop.height);
