/**
 * Trim the export output for static hosting:
 *  - remove Next RSC flight payloads (*.txt) — they are not needed for crawl/SEO
 *    and double the upload size. SEO text files (robots.txt / llms*.txt) are kept.
 *  - mirror every <route>.html to <route>/index.html so hosts that don't
 *    strip extensions (or that require a trailing slash) still resolve.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'out');
const KEEP_TXT = new Set(['robots.txt', 'llms.txt', 'llms-full.txt']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

if (!fs.existsSync(OUT)) {
  console.error('out/ not found — run `next build` (export mode) first.');
  process.exit(1);
}

const files = walk(OUT);

// 1. drop RSC .txt payloads (keep the SEO text files)
let removed = 0;
for (const f of files) {
  if (!f.endsWith('.txt')) continue;
  if (KEEP_TXT.has(path.basename(f)) && path.dirname(f) === OUT) continue;
  fs.unlinkSync(f);
  removed++;
}

// 2. mirror .html -> <route>/index.html
let created = 0;
for (const f of walk(OUT)) {
  if (!f.endsWith('.html')) continue;
  const noExt = path.relative(OUT, f).replace(/\.html$/, '');
  const targetFile = path.join(OUT, noExt, 'index.html');
  if (fs.existsSync(targetFile)) continue;
  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.copyFileSync(f, targetFile);
  created++;
}

const total = walk(OUT).reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`trimmed: ${removed} RSC payloads removed, ${created} route mirrors created`);
console.log(`final size: ${(total / 1024 / 1024).toFixed(1)} MB`);

// 3. drop redundant nested mirrors (<route>/index/index.html) left by repeated runs
let nested = 0;
(function clean(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(d, e.name);
    if (fs.existsSync(path.join(p, 'index', 'index.html'))) {
      fs.rmSync(path.join(p, 'index'), { recursive: true, force: true });
      nested++;
    }
    clean(p);
  }
})(OUT);
const finalFiles = walk(OUT);
const finalSize = finalFiles.reduce((s, f) => s + fs.statSync(f).size, 0);
console.log(`cleaned ${nested} nested mirrors`);
console.log(`FINAL: ${finalFiles.length} files, ${(finalSize / 1024 / 1024).toFixed(1)} MB`);
