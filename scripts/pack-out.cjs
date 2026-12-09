/**
 * Pack out/ into a .tar.gz using a pure-JS tar writer (no external tar dependency).
 * Reliable on Windows where shelling out to tar can be flaky.
 */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const OUT = 'D:/export/robohub/out';
const TARBALL = 'D:/export/robohub/robohub-out.tar.gz';

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else out.push(path.relative(base, p).replace(/\\/g, '/'));
  }
  return out;
}

/** Minimal USTAR header */
function tarHeader(name, size, mode, mtime) {
  const buf = Buffer.alloc(512);
  const write = (str, off, len) => {
    buf.write(str.slice(0, len - 1), off, len - 1, 'utf8');
  };
  write(name, 0, 100);
  write((mode & 0o7777).toString(8).padStart(7, '0') + '\0', 100, 8);
  write('0000000\0', 108, 8);          // uid
  write('0000000\0', 116, 8);          // gid
  write(size.toString(8).padStart(11, '0') + '\0', 124, 12);
  write(Math.floor(mtime / 1000).toString(8).padStart(11, '0') + '\0', 136, 12);
  buf.write('        ', 148, 8, 'utf8'); // checksum placeholder
  write('0', 156, 1);                  // typeflag '0' (regular file)
  write('ustar\0', 257, 6);
  write('00', 263, 2);
  // checksum
  let sum = 0;
  for (const b of buf) sum += b;
  buf.write(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8, 'utf8');
  return buf;
}

if (!fs.existsSync(OUT)) { console.error('out/ missing'); process.exit(1); }
try { fs.unlinkSync(TARBALL); } catch {}

const files = walk(OUT);
console.log(`packing ${files.length} files…`);

const chunks = [];
for (const rel of files) {
  const abs = path.join(OUT, rel);
  const data = fs.readFileSync(abs);
  const st = fs.statSync(abs);
  chunks.push(tarHeader(rel, data.length, st.mode, st.mtime));
  chunks.push(data);
  const pad = (512 - (data.length % 512)) % 512;
  if (pad) chunks.push(Buffer.alloc(pad));
}
// end-of-archive marker (two zero blocks)
chunks.push(Buffer.alloc(1024));

const tarBuf = Buffer.concat(chunks);
const gz = zlib.gzipSync(tarBuf, { level: 9 });
fs.writeFileSync(TARBALL, gz);

console.log(`robohub-out.tar.gz: ${(gz.length / 1024 / 1024).toFixed(2)} MB (raw ${(tarBuf.length / 1024 / 1024).toFixed(1)} MB)`);

// verify by reading it back
const check = zlib.gunzipSync(fs.readFileSync(TARBALL));
const blocks = check.length / 512;
console.log(`verify: ${blocks} tar blocks, ${check.length} bytes — OK`);
