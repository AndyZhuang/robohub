const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/export/robohub/data/robohub.db');

const PATTERNS = [
  [/\u2014\?/g, '\u2014 '],   // —?  →  — 
  [/\u2013\?/g, '\u2013 '],   // –?  →  – 
  [/\uFFFD/g, '\u2014'],      // U+FFFD → —
  [/\u00A0/g, ' '],          // nbsp → space
  [/\s{3,}/g, '  '],         // collapse multi-space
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

let n = 0;
for (const [table, cols] of Object.entries(TABLES)) {
  for (const r of db.prepare(`SELECT id FROM ${table}`).all()) {
    const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(r.id);
    const upd = {};
    for (const col of cols) {
      let v = row[col];
      if (typeof v !== 'string') continue;
      const orig = v;
      for (const [re, rep] of PATTERNS) v = v.replace(re, rep);
      if (v !== orig) upd[col] = v;
    }
    if (Object.keys(upd).length) {
      const sets = Object.keys(upd).map(c => `${c} = ?`).join(', ');
      db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...Object.values(upd), r.id);
      n++;
    }
  }
}
console.log(`rows updated: ${n}`);
const t = db.prepare('SELECT title FROM wiki_pages LIMIT 4').all();
console.log(t.map(x => x.title).join('\n'));
