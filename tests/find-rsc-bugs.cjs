// Find event handlers in server components (files WITHOUT 'use client')
const fs = require('node:fs');
const path = require('node:path');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else if (/\.(tsx|jsx)$/.test(f.name)) out.push(p);
  }
  return out;
}

const files = walk('D:/export/robohub/src');
console.log('=== EVENT HANDLERS IN SERVER COMPONENTS (RSC build breakers) ===\n');
let bugs = 0;
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8');
  const isClient = /^\s*['"]use client['"]/.test(c);
  if (isClient) continue;
  const lines = c.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/\bon(Submit|Click|Change|Input|KeyDown|KeyUp|Blur|Focus|Mouse\w+|Pointer\w+|Touch\w+|Scroll|Drag\w*|Drop)\s*=/.test(line)) {
      bugs++;
      console.log(`  ${f.replace('D:/export/robohub/', '')}:${i + 1}`);
      console.log(`     ${line.trim().slice(0, 110)}`);
    }
  });
}
console.log(`\nTOTAL: ${bugs} event handlers in server components`);
