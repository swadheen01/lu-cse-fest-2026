// Builds public/og-image.png (1200x630) for link previews (WhatsApp, Facebook, X).
// White-text logo on the dark brand background — a transparent PNG turns white
// in previews and hides the white "LU CSE" letters.
import sharp from 'sharp';
const W = 1200, H = 630, LOGO_H = 400;
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="a" cx="30%" cy="35%" r="60%"><stop offset="0" stop-color="#1E4BAE" stop-opacity=".45"/><stop offset="1" stop-color="#1E4BAE" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="78%" cy="70%" r="55%"><stop offset="0" stop-color="#E8431A" stop-opacity=".28"/><stop offset="1" stop-color="#E8431A" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#0D0F1A"/><rect width="100%" height="100%" fill="url(#a)"/><rect width="100%" height="100%" fill="url(#b)"/>
</svg>`);
const logo = await sharp('public/logo-dark.png').resize({ height: LOGO_H }).toBuffer();
const { width: lw } = await sharp(logo).metadata();
await sharp(bg).composite([{ input: logo, left: Math.round((W - lw) / 2), top: Math.round((H - LOGO_H) / 2) }])
  .png({ compressionLevel: 9 }).toFile('public/og-image.png');
console.log('public/og-image.png', W, H);
