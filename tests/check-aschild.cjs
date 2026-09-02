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

for (const f of walk('D:/export/robohub/src')) {
  const c = fs.readFileSync(f, 'utf8');
  if (c.includes('asChild')) console.log(f);
}
