const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('D:/export/robohub/data/robohub.db');
for (const t of ['products', 'wiki_pages', 'questions', 'projects', 'brands', 'categories', 'users', 'discussions']) {
  const cols = db.prepare(`PRAGMA table_info(${t})`).all().map(c => c.name);
  const n = db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get().c;
  console.log(`${t} (${n}): ${cols.join(', ')}\n`);
}
const p = db.prepare('SELECT * FROM products LIMIT 1').get();
console.log('SAMPLE product:', JSON.stringify(p, null, 2).slice(0, 700));
const w = db.prepare('SELECT * FROM wiki_pages LIMIT 1').get();
console.log('\nSAMPLE wiki:', JSON.stringify(w, null, 2).slice(0, 600));
const q = db.prepare('SELECT * FROM questions LIMIT 1').get();
console.log('\nSAMPLE question:', JSON.stringify(q, null, 2).slice(0, 500));
