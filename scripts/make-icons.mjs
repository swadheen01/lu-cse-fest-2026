// Builds the site icons (favicon.ico, icon.png, apple-icon.png) in src/app and public.
// Opaque dark background: Google search and browsers show icons on white,
// which hid the white "LU CSE" letters. The logo fits inside a circle
// because Google crops search-result icons round.
import sharp from 'sharp';
import fs from 'node:fs';

async function icon(size) {
  const w = Math.round(size * 0.8);
  const logo = await sharp('public/logo-dark.png').resize({ width: w }).toBuffer();
  const { height: h } = await sharp(logo).metadata();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <defs><radialGradient id="g" cx="35%" cy="35%" r="75%"><stop offset="0" stop-color="#1E3A8A"/><stop offset="1" stop-color="#0D0F1A"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  return sharp(bg).composite([{ input: logo, left: Math.round((size - w) / 2), top: Math.round((size - h) / 2) }]).png().toBuffer();
}

// ICO containing PNG images (supported by every current browser).
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, o); head.writeUInt8(size >= 256 ? 0 : size, o + 1);
    head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(buf.length, o + 8); head.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const big = await icon(512), apple = await icon(180);
const icoBuf = ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await icon(size) }))));
for (const dir of ['src/app', 'public']) {
  fs.writeFileSync(`${dir}/icon.png`, big);
  fs.writeFileSync(`${dir}/favicon.ico`, icoBuf);
}
fs.writeFileSync('src/app/apple-icon.png', apple);
fs.writeFileSync('public/apple-touch-icon.png', apple);
console.log('icons written');
