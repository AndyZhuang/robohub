// Replace <Button asChild><Link>...</Link></Button> with <Link className="btn-styles">...</Link>
const fs = require('node:fs');
const path = require('node:path');

const files = [
  'D:/export/robohub/src/app/[locale]/about/page.tsx',
  'D:/export/robohub/src/app/[locale]/about/[...slug]/page.tsx',
  'D:/export/robohub/src/app/[locale]/qa/ask/page.tsx',
  'D:/export/robohub/src/app/[locale]/qa/page.tsx',
];

const buttonBaseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  // Find each asChild block, capture inner children, build replacement
  // We replace patterns like:
  //   <Button asChild>...children...</Button>
  // with:
  //   <Link className="<base> + variant-derived classes">...children...</Link>
  // To keep this simple, we use the default variant classes for href wrappers
  // (these were used for primary CTAs and outline back-home links).
  const re = /<Button\s+asChild>([\s\S]*?)<\/Button>/g;
  c = c.replace(re, (_m, inner) => {
    return `<Link className="${buttonBaseClasses} bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">${inner}</Link>`;
  });
  fs.writeFileSync(f, c, 'utf8');
  console.log('fixed', f);
}
