const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const out = 'D:/export/robohub-showcase/screenshots';
fs.mkdirSync(out, { recursive: true });
const pages = [
  { name: '01-home', url: 'http://localhost:3000/en' },
  { name: '02-products', url: 'http://localhost:3000/en/products?category=humanoid' },
  { name: '03-product-detail', url: 'http://localhost:3000/en/products/unitree-g1-humanoid-robot-basic' },
  { name: '04-qa', url: 'http://localhost:3000/en/qa' },
  { name: '05-wiki', url: 'http://localhost:3000/en/wiki/unitree-g1' },
  { name: '06-projects', url: 'http://localhost:3000/en/projects/microban' },
  { name: '07-ai', url: 'http://localhost:3000/en/ai' },
  { name: '08-community', url: 'http://localhost:3000/en/community' },
  { name: '09-zh-home', url: 'http://localhost:3000/zh' },
  { name: '10-mobile', url: 'http://localhost:3000/en/products?category=humanoid', w: 390, h: 844 },
];
(async () => {
  const b = await chromium.launch();
  for (const cfg of pages) {
    const ctx = await b.newContext({ viewport: { width: cfg.w || 1440, height: cfg.h || 900 } });
    const p = await ctx.newPage();
    await p.goto(cfg.url, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(2000);
    const f = path.join(out, cfg.name + '.png');
    await p.screenshot({ path: f, fullPage: true });
    console.log('saved', f);
    await ctx.close();
  }
  await b.close();
})();
