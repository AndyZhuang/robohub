// Find all asChild variants
const fs = require('node:fs');
const path = require('node:path');

function walk(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) out.push(...walk(p));
    else if (f.name.endsWith('.tsx') || f.name.endsWith('.ts')) out.push(p);
  }
  return out;
}

const files = walk('D:/export/robohub/src');
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8');
  const m = c.match(/<Button[^>]*asChild[^>]*>/g);
  if (m) console.log(`${f}: ${m.length} matches\n  ${m.join('\n  ')}`);
}
