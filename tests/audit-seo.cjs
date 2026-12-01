// Audit SEO/GEO readiness
const fs = require('node:fs');
const path = require('node:path');

const ROOT = 'D:/export/robohub';

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

console.log('=== public/ ===');
const pub = walk(path.join(ROOT, 'public'));
pub.forEach(f => console.log('  ' + f.replace(ROOT + '/', '')));

console.log('\n=== src/app top level ===');
walk(path.join(ROOT, 'src/app'), [], 0);
const appTop = fs.readdirSync(path.join(ROOT, 'src/app'), { withFileTypes: true });
appTop.forEach(f => console.log('  ' + (f.isDirectory() ? '[D] ' : '[F] ') + f.name));

console.log('\n=== SEO files present? ===');
const seoFiles = ['robots.txt', 'sitemap.xml', 'manifest.json', 'llms.txt', 'sitemap.ts', 'robots.ts', 'manifest.ts'];
for (const s of seoFiles) {
  const found = walk(ROOT).filter(f => f.endsWith(s) && !f.includes('node_modules') && !f.includes('.next'));
  console.log('  ' + s + ': ' + (found.length ? found.map(f=>f.replace(ROOT+'/','')).join(', ') : 'MISSING'));
}

console.log('\n=== JSON-LD / structured data in code? ===');
const codeFiles = walk(path.join(ROOT, 'src')).filter(f => /\.(tsx?|jsx?)$/.test(f));
let jsonld = 0;
for (const f of codeFiles) {
  const c = fs.readFileSync(f, 'utf8');
  if (c.includes('application/ld+json') || c.includes('schema.org')) { jsonld++; console.log('  ' + f.replace(ROOT+'/','')); }
}
if (!jsonld) console.log('  NONE — no JSON-LD structured data');

console.log('\n=== hreflang / alternates? ===');
let href = 0;
for (const f of codeFiles) {
  const c = fs.readFileSync(f, 'utf8');
  if (c.includes('alternates') || c.includes('hreflang')) { href++; console.log('  ' + f.replace(ROOT+'/','')); }
}
if (!href) console.log('  NONE');

console.log('\n=== canonical? ===');
let canon = 0;
for (const f of codeFiles) {
  const c = fs.readFileSync(f, 'utf8');
  if (c.includes('canonical')) { canon++; console.log('  ' + f.replace(ROOT+'/','')); }
}
if (!canon) console.log('  NONE');

console.log('\n=== metadata coverage per page ===');
const pages = codeFiles.filter(f => f.endsWith('page.tsx'));
let withMeta = 0;
for (const f of pages) {
  const c = fs.readFileSync(f, 'utf8');
  const has = c.includes('generateMetadata') || c.includes('export const metadata');
  if (has) withMeta++;
  console.log('  ' + (has ? '[META] ' : '[  -  ] ') + f.replace(ROOT+'/src/app/',''));
}
console.log(`\n  ${withMeta}/${pages.length} pages have their own metadata`);

console.log('\n=== next.config (baseUrl/metadata) ===');
console.log(fs.readFileSync(path.join(ROOT,'next.config.mjs'),'utf8'));
