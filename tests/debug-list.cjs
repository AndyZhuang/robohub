const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', e => console.log('PAGEERR:', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('CONERR:', m.text()); });
  await p.goto('http://localhost:3000/en/products', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  const cards = await p.locator('a[href^="/en/products/"]').count();
  const h1 = await p.locator('h1').first().textContent().catch(() => '(no h1)');
  const h1Any = await p.locator('h1').count();
  const bodyText = (await p.locator('body').textContent()).slice(0, 200);
  console.log('cards:', cards, 'h1:', h1, 'h1count:', h1Any);
  console.log('body head:', bodyText);
  // Test other key pages
  for (const path of ['/en', '/en/products', '/en/qa', '/en/wiki', '/en/projects', '/en/community', '/en/ai', '/en/auth/login', '/en/search?q=unitree', '/en/products/unitree-g1-humanoid-robot-basic']) {
    const r = await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded' });
    const status = r ? r.status() : 'no resp';
    await p.waitForTimeout(800);
    const h1 = await p.locator('h1').first().textContent().catch(() => '(none)');
    console.log(path, '→ status', status, 'h1:', h1);
  }
  await b.close();
})();
