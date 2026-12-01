// Scan + fix mojibake (UTF-8 decoded as GBK/CP1252) in DB text fields
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/export/robohub/data/robohub.db');

// Common UTF-8 -> GBK mis-decode replacements
const FIXES = [
  ['鈥?', '—'],  // em dash
  ['鈥?', '–'],  // en dash
  ['鈥檛', '→'],  // arrow
  ['鈥檚', '’'],
  ['鈥檟', '”'],
  ['鈥?', '·'],
  ['路', '·'],
  ['€', '—'],
];

const TABLES = {
  products: ['name', 'tagline', 'description', 'model', 'tags', 'price_label', 'location'],
  wiki_pages: ['title', 'excerpt', 'body'],
  questions: ['title', 'body', 'tags'],
  projects: ['name', 'tagline', 'description', 'tags', 'license', 'category'],
  brands: ['name', 'description', 'country'],
  categories: ['name', 'description'],
  users: ['name', 'bio', 'location'],
  discussions: ['title', 'body', 'tags', 'category'],
};

let totalFixed = 0;
for (const [table, cols] of Object.entries(TABLES)) {
  const rows = db.prepare(`SELECT id FROM ${table}`).all();
  for (const r of rows) {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(r.id);
    const updates = {};
    let changed = false;
    for (const col of cols) {
      const v = row[col];
      if (typeof v !== 'string') continue;
      let nv = v;
      // Detect the replacement char U+FFFD or classic GBK-mojibake lead bytes
      if (nv.includes('\uFFFD') || /[\u00C0-\u00FF]{2,}/.test(nv)) {
        // try re-decode: bytes -> gbk
        try {
          const buf = Buffer.from(nv, 'latin1');
          const decoded = new TextDecoder('gbk').decode(buf);
          if (!decoded.includes('\uFFFD')) nv = decoded;
        } catch {}
        // fallback explicit replacements
        for (const [bad, good] of FIXES) {
          if (nv.includes(bad)) { nv = nv.split(bad).join(good); changed = true; }
        }
        if (nv.includes('\uFFFD')) {
          nv = nv.replace(/\uFFFD/g, '—');
        }
        if (nv !== v) changed = true;
      }
      if (nv !== v) updates[col] = nv;
    }
    if (changed) {
      const sets = Object.keys(updates).map(c => `${c} = ?`).join(', ');
      db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...Object.values(updates), r.id);
      totalFixed++;
      console.log(`fixed ${table}/${r.id}: ${Object.keys(updates).join(',')}`);
    }
  }
}
console.log(`\nTotal rows fixed: ${totalFixed}`);
