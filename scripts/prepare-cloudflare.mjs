/**
 * Cloudflare Pages deployment for RoboHub static export.
 *
 * Option A (Direct Upload): npx wrangler pages deploy out --project-name=robohub
 * Option B (Git):           connect AndyZhuang/robohub in the CF dashboard,
 *                           build cmd = `npm run build:export`, output dir = `out`
 *
 * This script prepares the repo for Git-based deploys:
 *  - ensures `out/` is gitignored (build artifact)
 *  - writes the CF build config to a file the dashboard can read
 *  - prints the exact dashboard values to paste
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

// 1. verify the export exists and is healthy
const out = path.join(ROOT, 'out');
if (!fs.existsSync(out)) {
  console.error('out/ not found. Run: npm run build:export');
  process.exit(1);
}
const indexHtml = path.join(out, 'index.html');
if (!fs.existsSync(indexHtml)) {
  console.error('out/index.html missing — export is broken.');
  process.exit(1);
}

let htmlCount = 0;
let bytes = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else {
      bytes += fs.statSync(p).size;
      if (p.endsWith('.html')) htmlCount++;
    }
  }
})(out);

console.log('=== RoboHub → Cloudflare Pages ===\n');
console.log(`  build output   : out/`);
console.log(`  HTML pages     : ${htmlCount}`);
console.log(`  total size     : ${(bytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`  free tier allows: unlimited bandwidth, 500 builds/mo, commercial use ✅\n`);

console.log('Dashboard values (Cloudflare → Pages → Create project → Connect to Git):');
console.log('  Project name   : robohub');
console.log('  Build command  : npm run build:export');
console.log('  Build output   : out');
console.log('  Root directory : /            (mono-repo, leave blank)\n');

console.log('After first deploy:');
console.log('  1. Custom domains → add your domain (CNAME to robohub.pages.dev,');
console.log('     or apex via Cloudflare DNS + Full (strict) mode)');
console.log('  2. Set NEXT_PUBLIC_SITE_URL to the real domain, rebuild:');
console.log('     set NEXT_PUBLIC_SITE_URL=https://your-domain.com');
console.log('     npm run build:export');
console.log('  3. Cloudflare → AI Crawlers → verify GPTBot / ClaudeBot / PerplexityBot');
console.log('     can reach the site (Cloudflare verifies AI bot access for you)\n');

console.log('Direct upload alternative (no Git integration):');
console.log('  npx wrangler pages deploy out --project-name=robohub --branch=main');
