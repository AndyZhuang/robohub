// Insert ItemList JSON-LD into 4 listing pages
const fs = require('node:fs');

const specs = [
  {
    file: 'D:/export/robohub/src/app/[locale]/wiki/page.tsx',
    varName: 'pages',
    nameExpr: 'messages.wiki.title',
    urlFn: '(p) => `${SITE_URL}${prefix}/wiki/${p.slug}`',
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/qa/page.tsx',
    varName: 'questions',
    nameExpr: 'messages.qa.title',
    urlFn: '(q) => `${SITE_URL}${prefix}/qa/${q.id}`',
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/projects/page.tsx',
    varName: 'projects',
    nameExpr: 'messages.project.title',
    urlFn: '(p) => `${SITE_URL}${prefix}/projects/${p.slug}`',
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/community/page.tsx',
    varName: 'discussions',
    nameExpr: 'messages.community.title',
    urlFn: '(d) => `${SITE_URL}${prefix}/community#${d.id}`',
  },
];

for (const s of specs) {
  let c = fs.readFileSync(s.file, 'utf8');
  if (c.includes('<JsonLd data={ldItems}')) { console.log('skip', s.file); continue; }

  const decl = `  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: '${s.varName === 'pages' ? 'wiki' : s.varName === 'questions' ? 'qa' : s.varName === 'projects' ? 'projects' : 'community'}',
    name: ${s.nameExpr},
    items: ${s.varName}.map((x: any) => ({ name: x.title || x.name, url: ${s.urlFn.replace(/\(p\)|\(q\)|\(d\)/, '(x)')} })),
  });

`;
  // insert decl before the main "return (" of the page component (the one after the data queries)
  // find the last query line then the next "  return ("
  const qIdx = c.indexOf(`const ${s.varName} = query`);
  const retIdx = c.indexOf('\n  return (', qIdx);
  if (retIdx < 0) { console.log('SKIP (no return found)', s.file); continue; }
  c = c.slice(0, retIdx + 1) + '\n' + decl + c.slice(retIdx + 1);

  // insert <JsonLd data={ldItems} /> right after the return ( opening
  const retIdx2 = c.indexOf('\n  return (', qIdx);
  const openTagEnd = c.indexOf('\n', retIdx2 + 11);
  c = c.slice(0, openTagEnd + 1) + '      <JsonLd data={ldItems} />\n' + c.slice(openTagEnd + 1);

  fs.writeFileSync(s.file, c, 'utf8');
  console.log('patched', s.file.replace('D:/export/robohub/', ''));
}
