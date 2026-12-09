// Screenshot the live VPS deployment
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE || 'http://207-148-66-81.sslip.io';
const OUT = 'D:/export/robohub-showcase/screenshots-live';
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
  { n: '13-mobile', u: '/en/products/', w: 390, h: 844 },
];

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--no-sandbox',
      '--disable-extensions',
      '--disable-features=BlockInsecurePrivateNetworkRequests,BlockSecureContexts,InsecureRequestsBlockedAsSecure',
      '--allow-running-insecure-content',
      '--disable-web-security',
    ],
  });
  for (const cfg of pages) {
    const ctx = await browser.newContext({
      viewport: { width: cfg.w || 1440, height: cfg.h || 900 },
      ignoreHTTPSErrors: true,
      bypassCSP: true,
    });
    const p = await ctx.newPage();
    try {
      await p.goto(BASE + cfg.u, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await p.waitForTimeout(1500);
      await p.screenshot({ path: path.join(OUT, cfg.n + '.png'), fullPage: true });
      console.log('saved', cfg.n);
    } catch (e) {
      console.log('FAIL', cfg.n, e.message.slice(0, 60));
    }
    await ctx.close();
  }
  await browser.close();
})();
