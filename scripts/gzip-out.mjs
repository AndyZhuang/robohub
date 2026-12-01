// gzip all text assets in out/ for faster/smaller upload
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const OUT = path.join(process.cwd(), 'out');
const GZ = path.join(process.cwd(), 'out-gz');

const TEXT = new Set(['.html', '.txt', '.xml', '.json', '.css', '.js', '.svg']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

if (!fs.existsSync(OUT)) { console.error('out/ missing'); process.exit(1); }
fs.rmSync(GZ, { recursive: true, force: true });
fs.mkdirSync(GZ, { recursive: true });

const files = walk(OUT);
let raw = 0, gz = 0;
for (const f of files) {
  const rel = path.relative(OUT, f);
  const target = path.join(GZ, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const ext = path.extname(f);
  if (TEXT.has(ext)) {
    const data = zlib.gzipSync(fs.readFileSync(f), { level: 9 });
    fs.writeFileSync(target + '.gz', data);
    raw += fs.statSync(f).size;
    gz += data.length;
  } else {
    fs.copyFileSync(f, target);
  }
}
console.log(`text: ${(raw / 1024 / 1024).toFixed(1)}MB -> ${(gz / 1024 / 1024).toFixed(1)}MB gzipped`);
