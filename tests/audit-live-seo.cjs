// Full SEO/GEO audit against the LIVE deployed site
const https = require('node:https');
const BASE = process.env.BASE || 'https://iz6sqfcrbl7kh.space.mcode.cn';

function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { timeout: 25000, headers: { 'user-agent': 'Mozilla/5.0 (compatible; SEO-Audit/1.0)' } }, (r) => {
      let b = ''; r.on('data', (d) => (b += d)); r.on('end', () => res({ s: r.statusCode, b }));
    }).on('error', rej);
  });
}
const g = (h, re) => (h.match(re) || ['', ''])[1].replace(/&amp;/g, '&');

(async () => {
  console.log('=== JSON-LD SCHEMAS (live) ===\n');
  const pages = [
    ['/en/', 'Home'], ['/en/products/', 'Products'], ['/en/qa/', 'QA list'],
    ['/en/wiki/', 'Wiki list'], ['/en/projects/', 'Projects'], ['/en/community/', 'Community'],
    ['/en/products/unitree-g1-humanoid-robot-basic/', 'Product detail'],
    ['/en/qa/0stSKfi1CnRnQQqIxN02N/', 'QA detail'],
    ['/en/wiki/unitree-g1/', 'Wiki article'],
    ['/en/projects/microban/', 'Project detail'],
    ['/en/brands/unitree-robotics/', 'Brand page'],
    ['/en/categories/humanoid/', 'Category page'],
  ];
  for (const [p, l] of pages) {
    const r = await get(BASE + p);
    const ld = [...r.b.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    const h = (s) => (ld.includes('"' + s + '"') ? 'Y' : '-');
    console.log('  ' + l.padEnd(15) + ' Org=' + h('Organization') + ' Web=' + h('WebSite') + ' Prod=' + h('Product') + ' QA=' + h('QAPage') + ' Art=' + h('TechArticle') + ' Src=' + h('SoftwareSourceCode') + ' List=' + h('ItemList') + ' Crumb=' + h('BreadcrumbList'));
  }

  console.log('\n=== META (live, product detail) ===\n');
  const p = await get(BASE + '/en/products/unitree-g1-humanoid-robot-basic/');
  console.log('  title      : ' + g(p.b, /<title>([^<]*)/));
  console.log('  canonical  : ' + g(p.b, /<link rel="canonical" href="([^"]*)/));
  console.log('  desc       : ' + g(p.b, /<meta name="description" content="([^"]*)/).slice(0, 110));
  console.log('  og:image   : ' + g(p.b, /<meta property="og:image" content="([^"]*)/));
  console.log('  og:locale  : ' + g(p.b, /<meta property="og:locale" content="([^"]*)/));
  console.log('  hreflang   : ' + [...p.b.matchAll(/hrefLang="([^"]+)"/g)].map((m) => m[1]).join(', '));
  console.log('  robots     : ' + g(p.b, /<meta name="robots" content="([^"]*)/));
  console.log('  keywords   : ' + g(p.b, /<meta name="keywords" content="([^"]*)/).slice(0, 100));

  console.log('\n=== SEO / GEO ASSETS (live) ===\n');
  const sm = await get(BASE + '/sitemap.xml');
  console.log('  sitemap URLs         : ' + (sm.b.match(/<url>/g) || []).length);
  console.log('  xhtml:link alternates: ' + (sm.b.match(/xhtml:link/g) || []).length);
  const ll = await get(BASE + '/llms.txt');
  console.log('  llms.txt             : ' + ll.b.length + ' chars, ' + [...ll.b.matchAll(/^## /gm)].length + ' sections');
  const lf = await get(BASE + '/llms-full.txt');
  console.log('  llms-full.txt        : ' + (lf.b.length / 1024).toFixed(1) + ' KB');
  const rb = await get(BASE + '/robots.txt');
  console.log('  AI bots allowed      : ' + (rb.b.match(/User-agent: (GPTBot|ClaudeBot|PerplexityBot|Google-Extended|OAI-SearchBot|Applebot)/g) || []).length);
  console.log('  sitemap declared     : ' + (rb.b.includes('Sitemap:') ? 'YES' : 'NO'));
  const fd = await get(BASE + '/feed.xml');
  console.log('  RSS items            : ' + (fd.b.match(/<item>/g) || []).length);

  console.log('\n=== 4-LANGUE PARITY ===\n');
  for (const l of ['en', 'zh', 'ja', 'ko']) {
    const r = await get(BASE + '/' + l + '/');
    const t = g(r.b, /<title>([^<]*)/);
    const ld = r.b.includes('"@type":"Organization"');
    const hl = [...r.b.matchAll(/hrefLang="([^"]+)"/g)].map((m) => m[1]).join(',');
    console.log('  ' + l.toUpperCase() + ' : ' + t.slice(0, 52) + '  | LD=' + (ld ? 'Y' : 'n') + ' | hreflang=' + hl);
  }
})();
