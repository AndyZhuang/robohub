const Database = require('node:sqlite').DatabaseSync;
const db = new Database('data/robohub.db');
console.log('CATEGORIES:');
console.log(JSON.stringify(db.prepare('SELECT id, name, slug, icon, product_count FROM categories').all(), null, 2));
console.log('PRODUCTS first 5:');
console.log(JSON.stringify(db.prepare(`SELECT p.id, p.name, p.category_id, c.slug as cat_slug, c.name as cat_name
  FROM products p LEFT JOIN categories c ON p.category_id = c.id
  WHERE p.status='active' LIMIT 5`).all(), null, 2));
console.log('Total products:');
console.log(db.prepare("SELECT count(*) as c FROM products WHERE status='active'").all());
