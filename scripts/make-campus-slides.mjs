// Builds the homepage hero campus slider photos from assets/university_images:
//   public/campus/photo-1.webp … photo-7.webp (whole photos, never cropped —
//   the slider shows each one in full over a blurred copy, and the viewer reuses them)
// Order matters — photo (f) shows first. (g is skipped: it carries a photographer watermark.)
// Usage: node scripts/make-campus-slides.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/campus');
fs.mkdirSync(outDir, { recursive: true });

const photos = ['f', 'a', 'b', 'c', 'e', 'd', 'h'];

for (const old of fs.readdirSync(outDir)) fs.rmSync(path.join(outDir, old));
for (const [i, name] of photos.entries()) {
  const out = path.join(outDir, `photo-${i + 1}.webp`);
  await sharp(path.join(root, 'assets/university_images', `${name}.jpeg`))
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  console.log(path.relative(root, out), `${Math.round(fs.statSync(out).size / 1024)} KB`);
}
