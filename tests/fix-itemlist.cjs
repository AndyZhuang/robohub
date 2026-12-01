// Fix the broken ItemList insertion in 4 listing pages
const fs = require('node:fs');

const specs = [
  { file: 'D:/export/robohub/src/app/[locale]/wiki/page.tsx', varName: 'pages', path: 'wiki', name: 'messages.wiki.title', urlTpl: '${SITE_URL}${prefix}/wiki/${x.slug}' },
  { file: 'D:/export/robohub/src/app/[locale]/qa/page.tsx', varName: 'questions', path: 'qa', name: 'messages.qa.title', urlTpl: '${SITE_URL}${prefix}/qa/${x.id}' },
  { file: 'D:/export/robohub/src/app/[locale]/projects/page.tsx', varName: 'projects', path: 'projects', name: 'messages.project.title', urlTpl: '${SITE_URL}${prefix}/projects/${x.slug}' },
  { file: 'D:/export/robohub/src/app/[locale]/community/page.tsx', varName: 'discussions', path: 'community', name: 'messages.community.title', urlTpl: '${SITE_URL}${prefix}/community#${x.id}' },
];

for (const s of specs) {
  let c = fs.readFileSync(s.file, 'utf8');

  // 1. remove the broken ldItems block (from "  const ldItems = itemListSchema({" to the line "  });\n")
  const startIdx = c.indexOf('  const ldItems = itemListSchema({');
  if (startIdx < 0) { console.log('no ldItems in', s.file); continue; }
  const endIdx = c.indexOf('\n  });', startIdx);
  c = c.slice(0, startIdx) + c.slice(endIdx + '\n  });'.length);

  // 2. insert a correct ldItems block right before the main "  return ("
  const retIdx = c.indexOf('\n  return (', c.indexOf(`const ${s.varName} = query`));
  const block = `\n  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: '${s.path}',
    name: ${s.name},
    items: ${s.varName}.map((x: any) => ({ name: x.title || x.name, url: \`${s.urlTpl}\` })),
  });
`;
  c = c.slice(0, retIdx) + block + c.slice(retIdx);

  // 3. fix the JSX: wrap return in fragment and put JsonLd inside
  const retIdx2 = c.indexOf('\n  return (', c.indexOf(`const ${s.varName} = query`));
  // find matching close: the return block ends with "\n  );\n}" — find last "  );" before EOF-ish
  const closeIdx = c.lastIndexOf('\n  );');
  if (closeIdx < retIdx2) { console.log('no close for', s.file); continue; }

  const head = c.slice(0, retIdx2);
  const bodyStart = retIdx2 + '\n  return ('.length;
  const body = c.slice(bodyStart, closeIdx);
  const tail = c.slice(closeIdx);

  // strip the stray JsonLd line if present
  let cleanBody = body.replace(/\n\s*<JsonLd data=\{ldItems\} \/>/g, '');
  // trim leading newline+indent
  cleanBody = cleanBody.replace(/^\s*\n/, '');

  const newBlock =
    '\n  return (\n    <>\n      <JsonLd data={ldItems} />\n' +
    cleanBody.replace(/^/gm, '  ') +
    '\n    </>\n  );';
  c = head + newBlock + tail;

  fs.writeFileSync(s.file, c, 'utf8');
  console.log('fixed', s.file.replace('D:/export/robohub/', ''));
}
