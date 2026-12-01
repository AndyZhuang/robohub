/**
 * Build a static export for CDN hosting (cross-platform, no cross-env needed).
 * Usage: node scripts/build-export.mjs
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(cmd, args, env = {}) {
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32',
  });
  if (r.status !== 0) {
    console.error(`\n[build-export] step failed: ${cmd} ${args.join(' ')}`);
    process.exit(r.status || 1);
  }
}

console.log('[1/3] next build (export mode)…');
run(npm, ['run', 'build'], { NEXT_OUTPUT: 'export' });

console.log('\n[2/3] generating SEO/GEO assets…');
run(npm, ['run', 'seo:all']);

console.log('\n[3/3] mirroring routes for static hosts…');
run(npm, ['run', 'static:fix']);

console.log('\n✅ export ready in', path.join(ROOT, 'out'));
