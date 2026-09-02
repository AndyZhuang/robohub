// Run wal checkpoint to clear any leftover WAL state
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const db = new DatabaseSync(path.join(process.cwd(), 'data', 'robohub.db'));
db.exec('PRAGMA busy_timeout = 30000');
db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
console.log('WAL checkpoint done');
const r = db.prepare('SELECT count(*) as c FROM products').get();
console.log('products count:', r.c);
