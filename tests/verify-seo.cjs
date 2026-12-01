// Verify SEO/GEO output in built HTML
const fs = require('node:fs');
const path = require('node:path');

const OUT = 'D:/export/robohub/out';
const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

const tests = [
  { file: 'en/products/unitree-g1-humanoid-robot-basic.html', label: 'Product detail' },
  { file: 'en/qa/0stSKfi1CnRnQQqIxN02N.html', label: 'Q&A detail' },
  { file: 'en/wiki/unitree-g1.html', label: 'Wiki article' },
  { file: 'en/projects/microban.html', label: 'Project detail' },
  { file: 'en/products.html', label: 'Products list' },
  { file: 'en/brands/unitree-robotics.html', label: 'Brand page' },
  { file: 'en/categories/humanoid.html', label: 'Category page' },
  { file: 'en.html', label: 'Home' },
  { file: 'ja.html', label: 'Home JA' },
  { file: 'ko.html', label: 'Home KO' },
];

console.log('=== JSON-LD SCHEMAS ===\n');
for (const t of tests) {
  const html = read(path.join(OUT, t.file));
  if (!html) { console.log(`  MISSING ${t.file}`); continue; }
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  const has = (s) => (ld.includes(`"${s}"`) ? 'Y' : '-');
  console.log(`  ${t.label.padEnd(16)} blocks=${String(ld ? (ld.match(/application\/ld/g) || []).length : 0).padEnd(2)} Org=${has('Organization')} Web=${has('WebSite')} Prod=${has('Product')} QA=${has('QAPage')} Art=${has('TechArticle')} Src=${has('SoftwareSourceCode')} List=${has('ItemList')} Crumb=${has('BreadcrumbList')} FAQ=${has('FAQPage')}`);
}

console.log('\n=== CANONICAL + HREFLANG ===\n');
for (const t of tests.slice(0, 5)) {
  const html = read(path.join(OUT, t.file));
  if (!html) continue;
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/);
  const alts = [...html.matchAll(/hreflang="([^"]+)"\s+href="([^"]+)"/g)].map((m) => m[1]);
  console.log(`  ${t.label.padEnd(16)} canonical=${canon ? canon[1] : 'NONE'}`);
  console.log(`  ${''.padEnd(16)} hreflang=[${alts.join(', ')}]`);
}

console.log('\n=== OG / TWITTER / ROBOTS ===\n');
for (const t of tests.slice(0, 4)) {
  const html = read(path.join(OUT, t.file));
  if (!html) continue;
  const g = (re) => (html.match(re) || [''])[0].replace(/"/g, '').slice(0, 70);
  console.log(`  ${t.label}`);
  console.log(`    title      : ${g(/<title>([^<]*)<\/title>/)}`);
  console.log(`    og:title   : ${g(/property="og:title" content="([^"]*)"/)}`);
  console.log(`    og:image   : ${g(/property="og:image" content="([^"]*)"/)}`);
  console.log(`    desc       : ${g(/name="description" content="([^"]*)"/)}`);
  console.log(`    robots     : ${g(/name="robots" content="([^"]*)"/)}`);
}

console.log('\n=== SITEMAP / LLMS ===\n');
const sm = read(path.join(OUT, 'sitemap.xml'));
console.log(`  sitemap urls   : ${(sm.match(/<url>/g) || []).length}`);
console.log(`  xhtml:link refs: ${(sm.match(/xhtml:link/g) || []).length}`);
const ll = read(path.join(OUT, 'llms.txt'));
console.log(`  llms.txt chars : ${ll ? ll.length : 0}`);
console.log(`  llms.txt head  : ${ll ? ll.split('\n').slice(0, 3).join(' | ').slice(0, 110) : 'MISSING'}`);
const lf = read(path.join(OUT, 'llms-full.txt'));
console.log(`  llms-full KB   : ${lf ? (lf.length / 1024).toFixed(1) : 0}`);
const rb = read(path.join(OUT, 'robots.txt'));
console.log(`  robots AI bots : ${(rb.match(/User-agent: (GPTBot|ClaudeBot|PerplexityBot|Google-Extended|OAI-SearchBot)/g) || []).length} allowed`);
