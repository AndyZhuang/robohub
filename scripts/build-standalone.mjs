/**
 * Build the Next.js standalone server bundle for Docker deployment on a VPS.
 * Usage: node scripts/build-standalone.mjs
 */
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function run(cmd, args, env = {}) {
  const r = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32',
  });
  if (r.status !== 0) process.exit(r.status || 1);
}

console.log('[1/2] next build (standalone output)…');
run(npm, ['run', 'build'], { NEXT_OUTPUT: 'standalone' });

console.log('\n[2/2] generating SEO/GEO assets…');
run(npm, ['run', 'seo:all']);

console.log('\n✅ standalone bundle ready in .next/standalone');
console.log('   Docker build will copy it into the image.');
