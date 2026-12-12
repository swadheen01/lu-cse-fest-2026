// Builds info/LU-CSE-FEST-2027-Institution-List.pdf: every university / college
// offered in the registration "University" field (src/lib/universities.ts),
// with its campus location.
// Usage: node scripts/universities/build-list.mjs   (needs Playwright + Microsoft Edge)
//
// Names are read from universities.ts, so the PDF always matches the form.
// Addresses live in ADDRESS below; the build stops if a name has none.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.join(root, 'info/LU-CSE-FEST-2027-Institution-List.pdf');

/** Campus area and district / city. */
const ADDRESS = {
  // ── Public universities ──
  'University of Dhaka (DU)': 'Nilkhet Road, Shahbag, Dhaka 1000',
  'University of Rajshahi (RU)': 'Motihar, Rajshahi 6205',
  'University of Chittagong (CU)': 'Fatehpur, Hathazari, Chattogram 4331',
  'Jahangirnagar University (JU)': 'Savar, Dhaka 1342',
  'Bangladesh University of Engineering and Technology (BUET)': 'Palashi, Dhaka 1000',
  'Shahjalal University of Science and Technology (SUST)': 'Kumargaon, Sylhet 3114',
  'Sylhet Agricultural University (SAU)': 'Tilagor, Sylhet 3100',
  'Khulna University (KU)': 'Sher-e-Bangla Road, Khulna 9208',
  'Khulna University of Engineering & Technology (KUET)': 'Fulbarigate, Khulna 9203',
  'Rajshahi University of Engineering & Technology (RUET)': 'Kazla, Rajshahi 6204',
  'Chittagong University of Engineering & Technology (CUET)': 'Pahartali, Raozan, Chattogram 4349',
  'Dhaka University of Engineering & Technology (DUET), Gazipur': 'Joydebpur, Gazipur 1707',
  'Bangladesh Agricultural University (BAU)': 'Mymensingh 2202',
  'Islamic University, Kushtia (IU)': 'Shantidanga, Kushtia 7003',
  'Jagannath University (JnU)': 'Chittaranjan Avenue, Sadarghat, Dhaka 1100',
  'Comilla University (CoU)': 'Kotbari, Cumilla 3506',
  'Jatiya Kabi Kazi Nazrul Islam University (JKKNIU)': 'Trishal, Mymensingh 2224',
  'Mawlana Bhashani Science and Technology University (MBSTU)': 'Santosh, Tangail 1902',
  'Noakhali Science and Technology University (NSTU)': 'Sonapur, Noakhali 3814',
  'Patuakhali Science and Technology University (PSTU)': 'Dumki, Patuakhali 8602',
  'Hajee Mohammad Danesh Science and Technology University (HSTU)': 'Basherhat, Dinajpur 5200',
  'Jashore University of Science and Technology (JUST)': 'Churamonkathi, Jashore 7408',
  'Pabna University of Science and Technology (PUST)': 'Rajapur, Pabna 6600',
  'Begum Rokeya University, Rangpur (BRUR)': 'Park Mor, Rangpur 5404',
  'Gopalganj Science and Technology University (GSTU / BSMRSTU)': 'Gopalganj 8100',
  'University of Barishal (BU)': 'Kornokathi, Barishal 8254',
  'Rangamati Science and Technology University (RMSTU)': 'Jhagarbil, Rangamati 4500',
  'Bangladesh University of Textiles (BUTEX)': 'Tejgaon, Dhaka 1208',
  'Bangladesh University of Professionals (BUP)': 'Mirpur Cantonment, Dhaka 1216',
  'Sher-e-Bangla Agricultural University (SAU Dhaka)': 'Sher-e-Bangla Nagar, Dhaka 1207',
  'Chittagong Veterinary and Animal Sciences University (CVASU)': 'Khulshi, Chattogram 4225',
  'Khulna Agricultural University (KAU)': 'Khulna',
  'Habiganj Agricultural University (HAU)': 'Habiganj',
  'Sunamganj Science and Technology University (SSTU)': 'Sunamganj',
  'Jamalpur Science and Technology University (JSTU)': 'Melandah, Jamalpur',
  'Chandpur Science and Technology University (CSTU)': 'Chandpur',
  'Rabindra University, Bangladesh': 'Shahjadpur, Sirajganj',
  'Netrokona University': 'Netrokona',
  'Kishoreganj University': 'Kishoreganj',
  'Naogaon University': 'Naogaon',
  'Meherpur University': 'Meherpur',
  'Pirojpur Science and Technology University': 'Pirojpur',
  'Narayanganj Science and Technology University': 'Narayanganj',
  'Bangladesh Maritime University (BMU)': 'Pallabi, Mirpur, Dhaka',
  'Aviation and Aerospace University, Bangladesh (AAUB)': 'Lalmonirhat',
  'Bangladesh Digital University': 'Kaliakair, Gazipur',
  'Bangladesh Open University (BOU)': 'Board Bazar, Gazipur 1705',
  'National University, Bangladesh (NU)': 'Board Bazar, Gazipur 1704',
  'Islamic Arabic University': 'Mohammadpur, Dhaka',
  'Bangladesh Medical University (BMU, formerly BSMMU)': 'Shahbag, Dhaka 1000',
  'Sylhet Medical University': 'Sylhet',
  'Rajshahi Medical University': 'Rajshahi',
  'Chattogram Medical University': 'Chattogram',
  'Military Institute of Science and Technology (MIST)': 'Mirpur Cantonment, Dhaka 1216',
  'Bangladesh Army University of Engineering & Technology (BAUET), Natore': 'Qadirabad Cantonment, Natore',
  'Bangladesh Army University of Science and Technology (BAUST), Saidpur': 'Saidpur Cantonment, Nilphamari',
  'Bangladesh Army International University of Science & Technology (BAIUST), Cumilla': 'Cumilla Cantonment, Cumilla',
  'Islamic University of Technology (IUT)': 'Board Bazar, Gazipur 1704',

  // ── Private universities ──
  'Leading University, Sylhet': 'Ragib Nagar, South Surma, Sylhet 3112',
  'Metropolitan University, Sylhet': 'Bateshwar, Sylhet',
  'North East University Bangladesh (NEUB)': 'Telihaor, Sheikhghat, Sylhet',
  'Sylhet International University (SIU)': 'Shamimabad, Bagbari, Sylhet',
  'North South University (NSU)': 'Bashundhara R/A, Dhaka 1229',
  'BRAC University (BracU)': 'Merul Badda, Dhaka 1212',
  'Independent University, Bangladesh (IUB)': 'Bashundhara R/A, Dhaka 1229',
  'American International University-Bangladesh (AIUB)': 'Kuratoli, Khilkhet, Dhaka 1229',
  'East West University (EWU)': 'Aftabnagar, Dhaka 1212',
  'United International University (UIU)': 'Madani Avenue, Badda, Dhaka 1212',
  'Daffodil International University (DIU)': 'Daffodil Smart City, Ashulia, Savar, Dhaka',
  'Ahsanullah University of Science and Technology (AUST)': 'Tejgaon Industrial Area, Dhaka 1208',
  'University of Asia Pacific (UAP)': 'Farmgate, Dhaka 1205',
  'Bangladesh University of Business and Technology (BUBT)': 'Mirpur 2, Dhaka 1216',
  'Southeast University (SEU)': 'Tejgaon Industrial Area, Dhaka 1208',
  'Stamford University Bangladesh': 'Siddeswari, Dhaka',
  'State University of Bangladesh (SUB)': 'Mohammadpur, Dhaka',
  'Green University of Bangladesh (GUB)': 'Purbachal American City, Kanchan, Narayanganj',
  'Eastern University': 'Ashulia, Savar, Dhaka',
  'University of Liberal Arts Bangladesh (ULAB)': 'Mohammadpur, Dhaka',
  'Uttara University': 'Uttara, Dhaka',
  'Northern University Bangladesh (NUB)': 'Ashkona, Dakshinkhan, Dhaka',
  'Manarat International University': 'Ashulia, Savar, Dhaka',
  'Prime University': 'Mirpur 1, Dhaka',
  'Primeasia University': 'Banani, Dhaka',
  'World University of Bangladesh (WUB)': 'Uttara, Dhaka',
  'Bangladesh University': 'Mohammadpur, Dhaka',
  'Asian University of Bangladesh': 'Ashulia, Savar, Dhaka',
  'Dhaka International University (DIU Dhaka)': 'Satarkul, Badda, Dhaka',
  'Atish Dipankar University of Science and Technology': 'Dhaka',
  'IBAIS University': 'Dhaka',
  'Royal University of Dhaka': 'Dhaka',
  'Shanto-Mariam University of Creative Technology': 'Uttara, Dhaka',
  'The Millennium University': 'Dhaka',
  'Victoria University of Bangladesh': 'Dhaka',
  'City University': 'Khagan, Birulia, Savar, Dhaka',
  'University of Information Technology and Sciences (UITS)': 'Baridhara, Dhaka',
  'Presidency University': 'Dhaka',
  'Canadian University of Bangladesh': 'Dhaka',
  "Central Women's University": 'Dhaka',
  'European University of Bangladesh': 'Gabtoli, Mirpur, Dhaka',
  'Fareast International University': 'Dhaka',
  'German University Bangladesh': 'Gazipur',
  'Gono Bishwabidyalay': 'Savar, Dhaka',
  'Hamdard University Bangladesh': 'Gazaria, Munshiganj',
  'International University of Business Agriculture and Technology (IUBAT)': 'Uttara, Dhaka 1230',
  'ASA University Bangladesh': 'Shyamoli, Dhaka',
  'BGMEA University of Fashion & Technology (BUFT)': 'Uttara, Dhaka',
  'Bangladesh University of Health Sciences (BUHS)': 'Mirpur, Dhaka',
  'Notre Dame University Bangladesh (NDUB)': 'Arambagh, Motijheel, Dhaka',
  'University of South Asia': 'Dhaka',
  'Sonargaon University': 'Dhaka',
  'Anwer Khan Modern University': 'Dhanmondi, Dhaka',
  'Queens University': 'Dhaka',
  'NPI University of Bangladesh': 'Manikganj',
  'Ranada Prasad Shaha University': 'Narayanganj',
  'Bangladesh Islami University': 'Dhaka',
  'Tagore University of Creative Arts': 'Uttara, Dhaka',
  'International Islamic University Chittagong (IIUC)': 'Kumira, Sitakunda, Chattogram',
  'Premier University, Chittagong': 'Chattogram',
  'East Delta University (EDU)': 'Chattogram',
  'University of Science and Technology Chittagong (USTC)': "Foy's Lake, Khulshi, Chattogram",
  'Southern University Bangladesh': 'Chattogram',
  'BGC Trust University Bangladesh': 'Chandanaish, Chattogram',
  'Port City International University': 'Chattogram',
  'Chittagong Independent University (CIU)': 'Chattogram',
  'University of Creative Technology Chittagong': 'Chattogram',
  'Asian University for Women (AUW)': 'Chattogram',
  'Feni University': 'Feni',
  "Cox's Bazar International University": "Cox's Bazar",
  'Britannia University, Cumilla': 'Cumilla',
  'CCN University of Science and Technology, Cumilla': 'Kotbari, Cumilla',
  'Bandarban University': 'Bandarban',
  'Varendra University': 'Rajshahi',
  'North Bengal International University': 'Rajshahi',
  'Rajshahi Science & Technology University (RSTU), Natore': 'Natore',
  'Pundra University of Science & Technology, Bogura': 'Bogura',
  'Exim Bank Agricultural University Bangladesh': 'Chapai Nawabganj',
  'Khwaja Yunus Ali University': 'Enayetpur, Sirajganj',
  'Teesta University, Rangpur': 'Rangpur',
  'Northern University of Business and Technology Khulna': 'Khulna',
  'North Western University, Khulna': 'Khulna',
  'Khulna Khan Bahadur Ahsanullah University': 'Khulna',
  'First Capital University of Bangladesh': 'Chuadanga',
  'Rabindra Maitree University, Kushtia': 'Kushtia',
  'Global University Bangladesh, Barishal': 'Barishal',
  'Trust University, Barishal': 'Barishal',
  'University of Global Village (UGV), Barishal': 'Barishal',
  'Times University Bangladesh, Faridpur': 'Faridpur',
  'Z.H. Sikder University of Science & Technology': 'Shariatpur',
  'Ishakha International University, Kishoreganj': 'Kishoreganj',

  // ── Colleges ──
  'Sylhet Engineering College (SEC)': 'Tilagor, Sylhet',
  'Murari Chand College (MC College), Sylhet': 'Tilagor, Sylhet',
  'Sylhet Government College': 'Tilagor, Sylhet',
  "Sylhet Government Women's College": 'Sylhet',
  'Madan Mohan College, Sylhet': 'Sylhet',
  'Sylhet Polytechnic Institute': 'Sylhet',
  'Sylhet Cadet College': 'Sylhet',
  'Jalalabad Cantonment Public School & College': 'Jalalabad Cantonment, Sylhet',
  'Blue Bird School & College, Sylhet': 'Sylhet',
  'Scholarshome, Sylhet': 'Sylhet',
  'Sylhet MAG Osmani Medical College': 'Sylhet',
  'Jalalabad Ragib-Rabeya Medical College': 'Sylhet',
  'North East Medical College, Sylhet': 'Sylhet',
  "Sylhet Women's Medical College": 'Sylhet',
  'Park View Medical College, Sylhet': 'Sylhet',
  'Moulvibazar Government College': 'Moulvibazar',
  'Habiganj Government Brindaban College': 'Habiganj',
  'Sunamganj Government College': 'Sunamganj',
  'Notre Dame College, Dhaka': 'Arambagh, Motijheel, Dhaka',
  'Dhaka College': 'Mirpur Road, Dhaka',
  'Holy Cross College, Dhaka': 'Tejgaon, Dhaka',
  'Rajuk Uttara Model College': 'Uttara, Dhaka',
  'Dhaka Residential Model College': 'Mohammadpur, Dhaka',
  'Viqarunnisa Noon School & College': 'Bailey Road, Dhaka',
  'Adamjee Cantonment College': 'Dhaka Cantonment, Dhaka',
  'Dhaka City College': 'Dhanmondi, Dhaka',
  'BAF Shaheen College, Dhaka': 'Kurmitola, Dhaka Cantonment, Dhaka',
  'Chittagong College': 'Chattogram',
};

// ── Read the lists straight from the form's source ──
const src = fs.readFileSync(path.join(root, 'src/lib/universities.ts'), 'utf8');
const list = (name) => {
  const m = src.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\];`));
  if (!m) throw new Error(`List ${name} not found in universities.ts`);
  return [...m[1].matchAll(/^\s*(['"])((?:\\.|(?!\1).)*)\1,?/gm)].map((x) => x[2].replace(/\\'/g, "'"));
};
const sections = [
  ['Public Universities', list('PUBLIC_UNIVERSITIES')],
  ['Private Universities', list('PRIVATE_UNIVERSITIES')],
  ['Colleges & Institutes', list('COLLEGES')],
];
const missing = sections.flatMap(([, names]) => names.filter((n) => !ADDRESS[n]));
if (missing.length) {
  console.error('No address for:\n  ' + missing.join('\n  '));
  process.exit(1);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const total = sections.reduce((n, [, l]) => n + l.length, 0);
const logo = `data:image/png;base64,${(await sharp(path.join(root, 'public/logo-light.png')).resize({ width: 360 }).png().toBuffer()).toString('base64')}`;

let n = 0;
const tables = sections.map(([title, names]) => `
  <h2>${title} <span>${names.length}</span></h2>
  <table>
    <thead><tr><th class="no">#</th><th>Institution</th><th>Address / Location</th></tr></thead>
    <tbody>${names.map((name) => `<tr><td class="no">${++n}</td><td class="nm">${esc(name)}</td><td>${esc(ADDRESS[name])}, Bangladesh</td></tr>`).join('')}</tbody>
  </table>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @page { size: A4; margin: 22mm 14mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1c2333; font-size: 9.6pt; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .top { display: flex; align-items: center; gap: 6mm; border-bottom: 2px solid #1E4BAE; padding-bottom: 4mm; margin-bottom: 5mm; }
  .top img { height: 20mm; }
  .top h1 { margin: 0; font-size: 18pt; color: #0D0F1A; letter-spacing: .2px; }
  .top p { margin: 1.2mm 0 0; color: #5a6478; font-size: 9.4pt; }
  .top .count { margin-left: auto; text-align: right; font-size: 8.6pt; color: #5a6478; }
  .top .count b { display: block; font-size: 20pt; color: #E8431A; font-family: Consolas, monospace; }
  h2 { font-size: 12pt; margin: 7mm 0 2.5mm; color: #1E4BAE; break-after: avoid; }
  h2 span { font-family: Consolas, monospace; font-size: 9pt; color: #fff; background: #F5A623; border-radius: 3px; padding: .3mm 1.6mm; margin-left: 1.5mm; vertical-align: 1px; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  th { text-align: left; background: #1E4BAE; color: #fff; font-size: 8.8pt; padding: 1.8mm 2.4mm; }
  td { padding: 1.6mm 2.4mm; border-bottom: 1px solid #e3e7ef; vertical-align: top; }
  tr { break-inside: avoid; }
  tbody tr:nth-child(even) td { background: #f4f6fb; }
  .no { width: 10mm; text-align: right; color: #7a8295; font-family: Consolas, monospace; }
  .nm { width: 58%; font-weight: 600; }
  .note { margin-top: 6mm; font-size: 8.4pt; color: #7a8295; }
</style></head><body>
  <div class="top">
    <img src="${logo}" alt="">
    <div><h1>Universities &amp; Colleges List</h1><p>Institutions available in the LU CSE FEST 2027 registration forms</p></div>
    <div class="count"><b>${total}</b>institutions</div>
  </div>
  ${tables}
  <p class="note">Addresses give the main campus area and city. Teams from an institution not in this list can type its name manually in the registration form.</p>
</body></html>`;

const header = `<div style="width:100%;margin:0 14mm;display:flex;justify-content:space-between;font-family:'Segoe UI',Arial,sans-serif;font-size:8pt;color:#7a8295;"><span>LU CSE FEST 2027 · Universities &amp; Colleges List</span><span>lucsefest.com</span></div>`;
const footer = `<div style="width:100%;margin:0 14mm;display:flex;justify-content:space-between;font-family:'Segoe UI',Arial,sans-serif;font-size:8pt;color:#7a8295;"><span>Organised by LUCC · Department of CSE, Leading University</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;

fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: header, footerTemplate: footer });
await browser.close();
console.log(`Wrote ${path.relative(root, out)} (${total} institutions)`);
