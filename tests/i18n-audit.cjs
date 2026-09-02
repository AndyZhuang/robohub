// Audit hardcoded text in [locale] pages
const fs = require('node:fs');
const path = require('node:path');

const root = 'D:/export/robohub/src/app/[locale]';
const hardcodedRe = />\s*[A-Z][a-zA-Z][a-zA-Z ,.!?&'\-:]{3,}\s*</g;

function walk(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) out.push(...walk(p));
    else if (f.name.endsWith('.tsx') || f.name.endsWith('.ts')) out.push(p);
  }
  return out;
}

const files = walk(root);
const report = [];
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8');
  const lines = c.split(/\r?\n/);
  const hits = [];
  lines.forEach((line, i) => {
    if (/use client/.test(line) || /import|^\s*\/\//.test(line)) return;
    const m = line.match(hardcodedRe);
    if (m) hits.push({ line: i + 1, text: m[0].slice(0, 60) });
  });
  if (hits.length) report.push({ file: f.replace('D:/export/robohub/', ''), hits });
}

report.sort((a, b) => b.hits.length - a.hits.length);
console.log('FILES WITH HARDCODED ENGLISH TEXT:');
for (const r of report) {
  if (r.hits.length >= 2) {
    console.log(`\n${r.file} (${r.hits.length} hits)`);
    r.hits.slice(0, 5).forEach(h => console.log(`  L${h.line}: ${h.text}`));
  }
}
console.log('\n--- TOTAL FILES WITH HARDCODED: ' + report.filter(r => r.hits.length >= 2).length);
