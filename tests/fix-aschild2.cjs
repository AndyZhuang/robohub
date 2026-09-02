// Re-fix: outer Link was wrapping inner Link, broke. Make outer <a> with href extracted from inner.
const fs = require('node:fs');

const files = [
  'D:/export/robohub/src/app/[locale]/about/page.tsx',
  'D:/export/robohub/src/app/[locale]/about/[...slug]/page.tsx',
  'D:/export/robohub/src/app/[locale]/qa/ask/page.tsx',
  'D:/export/robohub/src/app/[locale]/qa/page.tsx',
];

const buttonBaseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2';

for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  // Pattern: <Link className="...long classname...">
  //   <Link href={HREF}>CHILDREN</Link>
  // </Link>
  // Extract href and children, output <Link className="..." href={HREF}>CHILDREN</Link>
  const re = new RegExp(
    `<Link className="${buttonBaseClasses.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}">\\s*<Link\\s+href=(\\{` + '`[^`]+`' + '\\})>([\\s\\S]*?)<\\/Link>\\s*<\\/Link>',
    'g'
  );
  c = c.replace(re, (_m, href, children) => `<Link className="${buttonBaseClasses}" href=${href}>${children}</Link>`);
  fs.writeFileSync(f, c, 'utf8');
  console.log('re-fixed', f);
}
