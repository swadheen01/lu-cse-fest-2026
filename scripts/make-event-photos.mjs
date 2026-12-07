// Builds the homepage "Previous Events" photos from assets/Previous_events:
//   public/events/<slug>.webp (max 1600px wide)
// Usage: node scripts/make-event-photos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'assets/Previous_events');
const outDir = path.join(root, 'public/events');
fs.mkdirSync(outDir, { recursive: true });

const photos = [
  ['Divisional Inter-University Programming Contest (IUPC).jpeg', 'divisional-iupc'],
  ['LUCC Presents National Hackathon 2025.jpeg', 'national-hackathon-2025'],
  ['Divisional PUBG Tournament.jpeg', 'divisional-pubg'],
  ['Divisional College-Level ICT Quiz Competition.jpeg', 'ict-quiz'],
  ['Tech Seminar.jpeg', 'tech-seminar'],
  ['Tech-strom % outdoor game.jpeg', 'tech-storm-outdoor'],
];

for (const [file, slug] of photos) {
  const out = path.join(outDir, `${slug}.webp`);
  await sharp(path.join(src, file))
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  console.log(path.relative(root, out), `${Math.round(fs.statSync(out).size / 1024)} KB`);
}
