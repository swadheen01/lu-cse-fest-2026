// Developer photos from assets/developer/sust_iupc.jpg:
//   public/developer/robi-full.webp — the whole photo (for /developer)
//   public/developer/robi.webp      — the whole photo fitted into a square (footer tile; only a sliver of the bottom trimmed)
// Run: node scripts/make-developer-photo.mjs
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = 'assets/developer/sust_iupc.jpg';
mkdirSync('public/developer', { recursive: true });

const meta = await sharp(SRC).metadata();
await sharp(SRC).resize({ width: Math.min(900, meta.width) }).webp({ quality: 84 }).toFile('public/developer/robi-full.webp');
await sharp(SRC).resize(192, 192, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile('public/developer/robi.webp');
console.log(`wrote robi-full.webp (${meta.width}×${meta.height} source) and robi.webp`);
