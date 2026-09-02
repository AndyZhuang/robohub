// Strip <Button asChild> wrappers — convert to <Link className="..."> directly
const fs = require('node:fs');
const path = require('node:path');

function walk(dir) {
  const out = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) out.push(...walk(p));
    else if (f.name.endsWith('.tsx')) out.push(p);
  }
  return out;
}

const buttonBaseClasses = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

// Match <Button asChild variant=... size=... className="..."> ... <Link href=...>...</Link> ... </Button>
// or <Button asChild className=...> ... <a href=...>...</a> ... </Button>
// Simpler: find <Button asChild ... > (one block) </Button> and re-emit children directly,
// merging className. For Links, append button classes to their className.
const files = walk('D:/export/robohub/src');

let totalFixed = 0;
for (const f of files) {
  let c = fs.readFileSync(f, 'utf8');
  const original = c;

  // Pattern A: <Button asChild ... className="X">children</Button>
  // Replace with: <Link/anchor wrapper that has className "X + buttonBase"
  // Simpler: just remove <Button asChild> wrapper, but apply button classes to the inner Link
  const re = /<Button\s+asChild([^>]*)>([\s\S]*?)<\/Button>/g;
  c = c.replace(re, (m, attrs, inner) => {
    totalFixed++;
    // Extract className="..." from attrs
    const cm = attrs.match(/className="([^"]*)"/);
    const varM = attrs.match(/variant="([^"]*)"/);
    const sizeM = attrs.match(/size="([^"]*)"/);
    const cn = cm ? cm[1] : '';
    const variant = varM ? varM[1] : 'default';
    const size = sizeM ? sizeM[1] : 'default';
    // Build full button class
    // Just merge cn with base
    const fullCls = `${cn} ${buttonBaseClasses}`.trim();
    // For inner <Link href={...}> extract href, prepend className
    const linkRe = /<Link\s+href=(\{[^}]+\}|"[^"]+")([^>]*)>([\s\S]*?)<\/Link>/;
    const lm = inner.match(linkRe);
    if (lm) {
      const href = lm[1];
      const restAttrs = lm[2];
      const linkChildren = lm[3];
      return `<Link href=${href} className="${fullCls}"${restAttrs}>${linkChildren}</Link>`;
    }
    // Inner <a href=...>
    const aRe = /<a\s+href=("([^"]+)"|\{[^}]+\})([^>]*)>([\s\S]*?)<\/a>/;
    const am = inner.match(aRe);
    if (am) {
      const href = am[1];
      const restAttrs = am[3];
      const aChildren = am[4];
      return `<a href=${href} className="${fullCls}"${restAttrs}>${aChildren}</a>`;
    }
    // Fallback: keep as span with button classes
    return `<span className="${fullCls}">${inner}</span>`;
  });

  if (c !== original) {
    fs.writeFileSync(f, c, 'utf8');
    console.log('fixed', f);
  }
}
console.log('total fixed:', totalFixed);
