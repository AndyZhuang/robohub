const fs = require('node:fs');
try { fs.unlinkSync('D:/export/robohub/.git/index.lock'); console.log('removed lock'); } catch (e) { console.log('no lock'); }
