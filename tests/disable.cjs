// Move file to disabled location (avoid permanent delete)
const fs = require('node:fs');
const oldPath = 'D:/export/robohub/src/app/[locale]/qa/[id]/QADetailClient.tsx';
const newPath = 'D:/export/robohub/src/app/[locale]/qa/[id]/QADetailClient.tsx.bak';
if (fs.existsSync(oldPath)) {
  fs.renameSync(oldPath, newPath);
  console.log('moved', oldPath, '->', newPath);
} else {
  console.log('not found');
}
