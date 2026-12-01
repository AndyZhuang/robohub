// Screenshot the live deployed site
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE || 'http://localhost:3000';
const OUT = 'D:/export/robohub-showcase/screenshots-v3';
fs.mkdirSync(OUT, { recursive: true });

const pages = [
  { n: '01-home-en', u: '/en/' },
  { n: '02-home-zh', u: '/zh/' },
  { n: '03-home-ja', u: '/ja/' },
  { n: '04-home-ko', u: '/ko/' },
  { n: '05-products', u: '/en/products/' },
  { n: '06-product-detail', u: '/en/products/unitree-g1-humanoid-robot-basic/' },
  { n: '07-qa', u: '/en/qa/' },
  { n: '08-wiki', u: '/en/wiki/unitree-g1/' },
  { n: '09-projects', u: '/en/projects/' },
  { n: '10-community', u: '/en/community/' },
  { n: '11-ai', u: '/en/ai/' },
  { n: '12-brand', u: '/en/brands/unitree-robotics/' },
  { n: '13-category', u: '/en/categories/humanoid/' },
  { n: '14-mobile', u: '/en/products/', w: 390, h: 844 },
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const cfg of pages) {
    const ctx = await browser.newContext({ viewport: { width: cfg.w || 1440, height: cfg.h || 900 } });
    const p = await ctx.newPage();
    await p.goto(BASE + cfg.u, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await p.waitForTimeout(1800);
    const f = path.join(OUT, cfg.n + '.png');
    await p.screenshot({ path: f, fullPage: true });
    console.log('saved', cfg.n);
    await ctx.close();
  }
  await browser.close();
})();
