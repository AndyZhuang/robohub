// Verify the live VPS deployment
const http = require('node:http');
const https = require('node:https');

const HOSTS = ['207-148-66-81.sslip.io', '207.148.66.81'];
const PATHS = [
  '/en/', '/zh/', '/ja/', '/ko/',
  '/en/products/', '/en/qa/', '/en/wiki/', '/en/projects/', '/en/community/', '/en/ai/',
  '/en/products/unitree-g1-humanoid-robot-basic/',
  '/en/qa/0stSKfi1CnRnQQqIxN02N/',
  '/en/wiki/unitree-g1/',
  '/en/brands/unitree-robotics/',
  '/en/categories/humanoid/',
  '/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/feed.xml', '/og.png', '/manifest.json',
];

function get(host, path) {
  return new Promise((resolve) => {
    const req = http.get({ host, path, timeout: 20000, headers: { 'user-agent': 'Mozilla/5.0 (compatible; Verify/1.0)' } }, (res) => {
      let b = '';
      res.on('data', (d) => (b += d));
      res.on('end', () => resolve({ s: res.statusCode, b, h: res.headers }));
    });
    req.on('error', (e) => resolve({ s: 'ERR', b: '', err: e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ s: 'TIMEOUT', b: '' }); });
  });
}

(async () => {
  console.log('=== VPS DEPLOY CHECK ===\n');
  let fails = 0;
  const host = HOSTS[0];
  for (const p of PATHS) {
    const r = await get(host, p);
    const ok = r.s === 200;
    if (!ok) fails++;
    const title = (r.b.match(/<title>([^<]*)/) || [])[1] || '';
    const ld = r.b.includes('application/ld+json') ? 'LD' : ' - ';
    console.log(`  ${ok ? '✅' : '❌'} ${String(r.s).padEnd(4)} ${p.padEnd(46)} ${(r.b.length / 1024).toFixed(0).padStart(4)}KB ${ld} ${title.slice(0, 40)}`);
  }

  // raw IP should also work
  const ip = await get('207.148.66.81', '/en/');
  console.log(`\n  raw IP http://207.148.66.81/en/ → ${ip.s} ${ip.s === 200 ? '✅' : '❌'}`);

  console.log('\n=== CONTENT (live VPS) ===\n');
  const p = await get(host, '/en/products/unitree-g1-humanoid-robot-basic/');
  const g = (re) => ((p.b.match(re) || [])[1] || '').replace(/&amp;/g, '&');
  console.log('  canonical : ' + g(/<link rel="canonical" href="([^"]*)/));
  console.log('  og:url    : ' + g(/<meta property="og:url" content="([^"]*)/));
  console.log('  og:image  : ' + g(/<meta property="og:image" content="([^"]*)/));
  console.log('  hreflang  : ' + [...p.b.matchAll(/hrefLang="([^"]+)"/g)].map((m) => m[1]).join(', '));
  console.log('  JSON-LD   : Product=' + p.b.includes('"Product"') + ' Offer=' + p.b.includes('"Offer"') + ' Crumb=' + p.b.includes('"BreadcrumbList"'));

  const sm = await get(host, '/sitemap.xml');
  console.log('  sitemap   : ' + (sm.b.match(/<url>/g) || []).length + ' URLs, first=' + ((sm.b.match(/<loc>([^<]*)/) || [])[1]));

  const ll = await get(host, '/llms.txt');
  console.log('  llms.txt  : ' + ll.b.length + ' chars, starts: ' + ll.b.slice(0, 30).replace(/\n/g, ' '));

  const rb = await get(host, '/robots.txt');
  console.log('  robots    : ' + (rb.b.includes('GPTBot') ? 'AI bots allowed ✅' : 'MISSING'));

  console.log('\n=== 4 LANGUAGES ===\n');
  for (const l of ['en', 'zh', 'ja', 'ko']) {
    const r = await get(host, '/' + l + '/');
    const t = (r.b.match(/<title>([^<]*)/) || [])[1] || '';
    console.log(`  ${l.toUpperCase()} ${r.s}  ${t.slice(0, 50)}`);
  }

  console.log(`\n=== ${fails === 0 ? '✅ ALL PATHS OK' : '❌ ' + fails + ' FAILED'} ===`);
})();
