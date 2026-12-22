import fs from 'node:fs/promises';
import path from 'node:path';

const dataPath = path.resolve('research/reference/pages/all-routes-data.json');
const raw = JSON.parse(await fs.readFile(dataPath, 'utf8'));

const summary = {
  routeCount: Object.keys(raw).length,
  routes: [],
  uniqueFonts: new Set(),
  uniqueImageBaseUrls: new Set(),
};

for (const [url, page] of Object.entries(raw)) {
  if (page.error) {
    summary.routes.push({ url, slug: page.slug, error: page.error });
    continue;
  }
  for (const f of page.loadedFonts || []) {
    if (f.status === 'loaded') summary.uniqueFonts.add(`${f.family} | ${f.weight} | ${f.style}`);
  }
  for (const img of page.images || []) {
    if (img.src) summary.uniqueImageBaseUrls.add(img.src.split('?')[0]);
  }
  summary.routes.push({
    url,
    slug: page.slug,
    status: page.httpStatus,
    title: page.meta?.title,
    bodyBg: page.meta?.bodyBg,
    bodyFont: page.meta?.bodyFont,
    scrollHeight: page.meta?.scrollHeight,
    imageCount: (page.images || []).length,
    linkCount: (page.links || []).length,
    formCount: (page.formDetails || []).length,
    visibleTextSample: (page.visibleText || '').slice(0, 400).replace(/\n+/g, ' | '),
  });
}

console.log('=== ROUTE SUMMARY ===');
console.log(`Total routes: ${summary.routeCount}`);
for (const r of summary.routes) {
  console.log(`- [${r.status || 'ERR'}] ${r.slug}: ${r.url} (${r.imageCount || 0} imgs, h=${r.scrollHeight || 0}) | "${r.title || r.error}"`);
}
console.log('\n=== LOADED FONTS ===');
for (const f of summary.uniqueFonts) console.log(`- ${f}`);
console.log(`\n=== UNIQUE BASE IMAGE URLS (${summary.uniqueImageBaseUrls.size}) ===`);
for (const u of Array.from(summary.uniqueImageBaseUrls).slice(0, 30)) console.log(`- ${u}`);
console.log('\n=== CONTACT FORM ===');
const contact = Object.values(raw).find((p) => p.slug === 'contact');
if (contact?.formDetails) console.log(JSON.stringify(contact.formDetails, null, 2));
console.log('\n=== HOME VISIBLE TEXT ===');
const home = Object.values(raw).find((p) => p.slug === 'home');
if (home?.visibleText) console.log(home.visibleText.slice(0, 1200));
console.log('\n=== ABOUT VISIBLE TEXT ===');
const about = Object.values(raw).find((p) => p.slug === 'about');
if (about?.visibleText) console.log(about.visibleText.slice(0, 2000));
console.log('\n=== WORK VISIBLE TEXT ===');
const work = Object.values(raw).find((p) => p.slug === 'work');
if (work?.visibleText) console.log(work.visibleText.slice(0, 1200));
