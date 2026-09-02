// Quick debug: log all 404s to identify what's missing
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const failures = [];
  page.on('response', (resp) => {
    if (resp.status() === 404) {
      failures.push({ url: resp.url(), page: page.url() });
    }
  });

  for (const path of ['/en', '/en/products', '/en/qa', '/en/wiki', '/en/projects', '/en/community', '/en/ai', '/en/auth/login', '/en/products?category=humanoid']) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);
  }

  // Dedupe
  const unique = [...new Set(failures.map(f => f.url))];
  console.log(`Total 404 responses: ${failures.length}`);
  console.log(`Unique 404 URLs: ${unique.length}\n`);
  for (const u of unique) {
    console.log(`  ${u}`);
  }

  await browser.close();
}
run().catch(console.error);
