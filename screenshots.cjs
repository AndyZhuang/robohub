// Take screenshots of the running site
const { chromium } = require('playwright');

const PAGES = [
  { path: '/en', name: 'home-en' },
  { path: '/zh', name: 'home-zh' },
  { path: '/en/products', name: 'products' },
  { path: '/en/products/unitree-g1-humanoid-robot-basic', name: 'product-detail' },
  { path: '/en/qa', name: 'qa' },
  { path: '/en/wiki/ros-robot-operating-system', name: 'wiki-article' },
  { path: '/en/projects', name: 'projects' },
  { path: '/en/projects/microban', name: 'project-detail' },
  { path: '/en/community', name: 'community' },
  { path: '/en/ai', name: 'ai-assistant' },
  { path: '/en/search?q=unitree', name: 'search' },
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  for (const p of PAGES) {
    try {
      console.log(`Capturing ${p.name} (${p.path})...`);
      await page.goto(`http://localhost:3000${p.path}`, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `screenshots/${p.name}.png`, fullPage: false });
    } catch (e) {
      console.error(`Failed ${p.name}:`, e.message);
    }
  }
  await browser.close();
  console.log('Done!');
})();
