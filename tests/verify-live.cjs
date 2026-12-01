// Verify deployed site
const BASE = process.env.BASE || 'https://a0c4i6ltbwpye.space.mcode.cn';
const https = require('node:https');

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: 20000, headers: { 'user-agent': 'Mozilla/5.0 (compatible; SEO-Audit/1.0)' } }, (res) => {
      let body = '';
      res.on('data', (d) => (body += d));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
  });
}

(async () => {
  const paths = [
    '/en', '/zh', '/ja', '/ko',
    '/en/products', '/en/qa', '/en/wiki', '/en/projects', '/en/community',
    '/en/products/unitree-g1-humanoid-robot-basic',
    '/en/qa/0stSKfi1CnRnQQqIxN02N',
    '/en/wiki/unitree-g1',
    '/en/brands/unitree-robotics',
    '/en/categories/humanoid',
    '/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt', '/feed.xml', '/manifest.json', '/og.png',
  ];
  console.log('=== DEPLOYED SITE CHECK ===\n');
  let fails = 0;
  for (const p of paths) {
    try {
      const r = await get(BASE + p);
      const ok = r.status === 200;
      if (!ok) fails++;
      console.log(`  ${ok ? '✅' : '❌'} ${r.status} ${p.padEnd(50)} ${(r.body.length / 1024).toFixed(1)}KB`);
    } catch (e) {
      fails++;
      console.log(`  ❌ ERR ${p.padEnd(50)} ${e.message}`);
    }
  }

  // content checks
  console.log('\n=== CONTENT CHECKS ===\n');
  const home = await get(BASE + '/en');
  const checks = [
    ['JSON-LD Organization', home.body.includes('"@type":"Organization"')],
    ['JSON-LD WebSite + SearchAction', home.body.includes('"@type":"WebSite"') && home.body.includes('SearchAction')],
    ['canonical link', home.body.includes('rel="canonical"')],
    ['hreflang alternates', /hrefLang="(en|zh-CN|ja|ko)"/.test(home.body)],
    ['og:image', home.body.includes('og:image')],
    ['twitter:card', home.body.includes('twitter:card')],
    ['og:locale', home.body.includes('og:locale')],
    ['robots meta', home.body.includes('name="robots"')],
  ];
  for (const [n, ok] of checks) console.log(`  ${ok ? '✅' : '❌'} ${n}`);

  const prod = await get(BASE + '/en/products/unitree-g1-humanoid-robot-basic');
  console.log(`  ${prod.body.includes('"@type":"Product"') ? '✅' : '❌'} JSON-LD Product (detail)`);
  console.log(`  ${prod.body.includes('"@type":"Offer"') ? '✅' : '❌'} JSON-LD Offer (detail)`);

  const qa = await get(BASE + '/en/qa/0stSKfi1CnRnQQqIxN02N');
  console.log(`  ${qa.body.includes('"@type":"QAPage"') ? '✅' : '❌'} JSON-LD QAPage (detail)`);

  const wiki = await get(BASE + '/en/wiki/unitree-g1');
  console.log(`  ${wiki.body.includes('"@type":"TechArticle"') ? '✅' : '❌'} JSON-LD TechArticle (detail)`);

  const sm = await get(BASE + '/sitemap.xml');
  console.log(`  ${sm.body.includes('<urlset') ? '✅' : '❌'} sitemap.xml valid`);
  console.log(`  ${sm.body.includes('xhtml:link') ? '✅' : '❌'} sitemap xhtml:link alternates`);
  console.log(`  URL count: ${(sm.body.match(/<url>/g) || []).length}`);

  const ll = await get(BASE + '/llms.txt');
  console.log(`  ${ll.body.startsWith('# RoboHub') ? '✅' : '❌'} llms.txt format (llmstxt.org)`);
  console.log(`  ${ll.body.includes('## Marketplace') ? '✅' : '❌'} llms.txt has content sections`);

  const lf = await get(BASE + '/llms-full.txt');
  console.log(`  ${lf.body.length > 50000 ? '✅' : '❌'} llms-full.txt corpus (${(lf.body.length/1024).toFixed(1)}KB)`);

  const rb = await get(BASE + '/robots.txt');
  console.log(`  ${rb.body.includes('GPTBot') && rb.body.includes('ClaudeBot') ? '✅' : '❌'} robots.txt allows AI crawlers`);
  console.log(`  ${rb.body.includes('Sitemap:') ? '✅' : '❌'} robots.txt sitemap reference`);

  const ja = await get(BASE + '/ja');
  console.log(`  ${ja.body.includes('世界最大') || ja.body.includes('ロボット') ? '✅' : '❌'} JA homepage localized content`);

  console.log(`\n=== ${fails === 0 ? 'ALL PATHS OK' : fails + ' PATHS FAILED'} ===`);
})();
