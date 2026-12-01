const fs = require('node:fs');
const files = [
  'D:/export/robohub/src/app/[locale]/wiki/page.tsx',
  'D:/export/robohub/src/app/[locale]/qa/page.tsx',
  'D:/export/robohub/src/app/[locale]/projects/page.tsx',
  'D:/export/robohub/src/app/[locale]/community/page.tsx',
];
for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  // remove duplicate closing "  );\n  );" -> "  );"
  const before = c;
  c = c.replace(/\n  \);\r?\n  \);\r?\n\}/g, '\n  );\n}');
  if (c !== before) {
    fs.writeFileSync(f, c, 'utf8');
    console.log('fixed dup close:', f.replace('D:/export/robohub/', ''));
  } else {
    console.log('no dup found in', f.replace('D:/export/robohub/', ''));
  }
}
