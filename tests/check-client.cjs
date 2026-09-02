// Check which files have 'use client'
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

const files = walk('D:/export/robohub/src/app/[locale]');
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8');
  if (!c.includes("'use client'")) {
    // check if it uses useState or onClick
    const state = c.includes('useState') || c.includes('onClick') || c.includes('onChange');
    if (state) console.log('NO use client but has state: ' + f);
  }
}
