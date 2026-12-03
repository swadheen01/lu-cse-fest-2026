// Builds public/rules/LU-IUPC-2027-Rulebook.pdf from rulebook.html.
// Usage: node scripts/rulebook/build-rulebook.mjs
// Needs Playwright + Microsoft Edge, and Python with pypdfium2 (pip install pypdfium2) to merge
// the cover (no running header) with the rule pages (header + page numbers).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.join(root, 'public/rules/LU-IUPC-2027-Rulebook.pdf');

const png = async (file, width) =>
  `data:image/png;base64,${(await sharp(path.join(root, file)).resize({ width }).png().toBuffer()).toString('base64')}`;
const svg = (file) => `data:image/svg+xml;base64,${fs.readFileSync(path.join(root, file)).toString('base64')}`;

const festCover = await png('public/logo-light.png', 900);
const festHeader = await png('public/logo-light.png', 220);
const phitron = svg('public/partners/phitron.svg');
const lucc = await png('public/partners/lucc-dark.png', 600);

const html = fs.readFileSync(path.join(here, 'rulebook.html'), 'utf8')
  .replaceAll('{{FEST_LOGO}}', festCover)
  .replaceAll('{{PHITRON}}', phitron)
  .replaceAll('{{LUCC}}', lucc);
// Split at the cover markers: cover-only document and body-only document
const [head, rest] = html.split('<!-- COVER-START -->');
const [cover, body] = rest.split('<!-- COVER-END -->');
const coverHtml = head.replace('</head>', '<style>@page { margin: 0; }</style></head>') + cover + '</body></html>';
const bodyHtml = head + body;

// Running header/footer (not shown on the cover page, which has zero margins)
const headerTemplate = `
  <div style="width:100%; margin:0 20mm; padding-bottom:2.2mm; border-bottom:1px solid #9aa3b5; display:flex; align-items:center; justify-content:space-between; font-family:'Segoe UI',Arial,sans-serif; -webkit-print-color-adjust:exact;">
    <img src="${festHeader}" style="height:10mm" />
    <span style="font-size:9.5pt; color:#1c2333;">LU CSE FEST 2027 · Inter-University Programming Contest (IUPC)</span>
    <img src="${phitron}" style="height:6mm" />
  </div>`;
const footerTemplate = `
  <div style="width:100%; margin:0 20mm; display:flex; justify-content:space-between; font-family:'Segoe UI',Arial,sans-serif; font-size:8pt; color:#7a8295;">
    <span>Organised by LUCC · Department of CSE, Leading University</span>
    <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
  </div>`;

fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rulebook-'));
const coverPdf = path.join(tmp, 'cover.pdf');
const bodyPdf = path.join(tmp, 'body.pdf');
await page.setContent(coverHtml, { waitUntil: 'load' });
await page.pdf({ path: coverPdf, format: 'A4', printBackground: true, preferCSSPageSize: true });
await page.setContent(bodyHtml, { waitUntil: 'load' });
await page.pdf({
  path: bodyPdf,
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  displayHeaderFooter: true,
  headerTemplate,
  footerTemplate,
});
await browser.close();

execFileSync('python', ['-I', '-c', [
  'import sys, pypdfium2 as p',
  'out = p.PdfDocument.new()',
  'for f in sys.argv[2:]: out.import_pages(p.PdfDocument(f))',
  'out.save(sys.argv[1])',
].join('\n'), out, coverPdf, bodyPdf], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote', path.relative(root, out));
