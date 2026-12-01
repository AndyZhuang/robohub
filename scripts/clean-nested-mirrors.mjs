// Remove redundant nested route mirrors (out/en/products/index/index.html)
// Keep only <route>/index.html one level deep.
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'out');
let removed = 0;

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (!e.isDirectory()) continue;
    // if this dir contains an 'index' subdir that also contains index.html → redundant mirror
    const nested = path.join(p, 'index', 'index.html');
    if (fs.existsSync(nested)) {
      fs.rmSync(path.join(p, 'index'), { recursive: true, force: true });
      removed++;
    }
    walk(p);
  }
}

walk(OUT);
const files = [];
(function collect(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) collect(p); else files.push(p);
  }
})(OUT);
const total = files.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`removed ${removed} redundant nested mirrors`);
console.log(`files: ${files.length}, size: ${(total / 1024 / 1024).toFixed(1)} MB`);
