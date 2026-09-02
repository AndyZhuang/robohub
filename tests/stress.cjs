// Deep UX + stability audit
const { chromium } = require('playwright');
const tests = [];
const result = { passed: 0, failed: 0, issues: [] };

function ok(name) { result.passed++; tests.push('✅ ' + name); }
function fail(name, detail) { result.failed++; result.issues.push(name + ': ' + detail); tests.push('❌ ' + name + ' — ' + detail); }

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  const consoleErrs = [];
  p.on('pageerror', e => consoleErrs.push('PAGEERR: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') consoleErrs.push('CONERR: ' + m.text()); });

  // 1. Cold-start: hit every major page fresh, no console errors
  const pages = [
    '/en', '/en/products', '/en/products?category=humanoid', '/en/products?category=quadruped', '/en/products?condition=used',
    '/en/products?brand=unitree-robotics', '/en/products?q=arm',
    '/en/products/unitree-g1-humanoid-robot-basic', '/en/products/boston-dynamics-spot-explorer',
    '/en/qa', '/en/qa/0stSKfi1CnRnQQqIxN02N', '/en/qa/ask',
    '/en/wiki', '/en/wiki/ros-robot-operating-system', '/en/wiki/unitree-g1',
    '/en/projects', '/en/projects/microban',
    '/en/community', '/en/ai',
    '/en/auth/login', '/en/auth/register', '/en/dashboard', '/en/dashboard/products/new',
    '/en/about', '/en/about/help', '/en/about/contact', '/en/about/privacy', '/en/about/terms',
    '/zh', '/zh/products', '/zh/qa', '/zh/wiki', '/zh/projects',
  ];
  for (const path of pages) {
    const r = await p.goto('http://localhost:3000' + path, { waitUntil: 'domcontentloaded' });
    const status = r ? r.status() : 0;
    const title = (await p.title()).slice(0, 60);
    if (status !== 200) { fail(path, 'status ' + status); continue; }
    const h1 = await p.locator('h1').first().textContent().catch(() => '');
    if (!h1 || h1.trim().length < 1) { fail(path, 'no h1 found, status 200, title=' + title); continue; }
    ok(path + ' [' + status + ' / h1: ' + h1.slice(0, 30) + ']');
  }

  // 2. Real user interaction: type into search
  await p.goto('http://localhost:3000/en/search', { waitUntil: 'domcontentloaded' });
  const searchInput = p.locator('input[name="q"]').first();
  if (await searchInput.count() > 0) {
    await searchInput.fill('unitree');
    await p.keyboard.press('Enter');
    await p.waitForLoadState('domcontentloaded');
    await p.waitForTimeout(1000);
    const hasResults = await p.locator('a[href*="/products/"]').count();
    if (hasResults > 0) ok('search interaction returns product links (' + hasResults + ')');
    else fail('search interaction', 'no product links for "unitree"');
  } else {
    fail('search input', 'no input[name=q] on /en/search');
  }

  // 3. AI assistant
  await p.goto('http://localhost:3000/en/ai', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const aiInput = p.locator('input[placeholder*="ask" i], textarea[placeholder*="ask" i]').first();
  if (await aiInput.count() > 0) {
    await aiInput.fill('I need a humanoid under 30k');
    await p.keyboard.press('Enter');
    await p.waitForTimeout(2000);
    const response = await p.locator('body').textContent();
    if (response.includes('humanoid') || response.includes('recommend') || response.includes('Unitree')) ok('AI assistant responds to query');
    else fail('AI assistant', 'no relevant response content');
  } else {
    fail('AI assistant input', 'no input found on /en/ai');
  }

  // 4. Locale switch — click zh link if present
  await p.goto('http://localhost:3000/en', { waitUntil: 'domcontentloaded' });
  const zhLink = p.locator('a[href*="/zh"]').first();
  if (await zhLink.count() > 0) {
    await zhLink.click();
    await p.waitForLoadState('domcontentloaded');
    await p.waitForTimeout(1000);
    const h1 = await p.locator('h1').first().textContent();
    if (h1 && h1.length > 0) ok('locale switch EN→ZH works, h1=' + h1.slice(0, 30));
    else fail('locale switch', 'no h1 after switch');
  } else {
    fail('locale switch', 'no /zh link found in header');
  }

  // 5. Mobile viewport
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://localhost:3000/en', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1000);
  // Check that product cards stack on mobile
  await p.goto('http://localhost:3000/en/products', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const firstCard = await p.locator('a[href^="/en/products/"]').first().boundingBox();
  if (firstCard && firstCard.width < 400) ok('mobile product card width ' + Math.round(firstCard.width) + 'px (stacked)');
  else fail('mobile layout', 'card width ' + (firstCard ? firstCard.width : 'n/a') + 'px (expected < 400)');

  // 6. Console errors check
  if (consoleErrs.length > 0) {
    fail('console errors', consoleErrs.slice(0, 3).join(' | '));
  } else {
    ok('no console errors across ' + pages.length + ' pages');
  }

  // 7. Product detail cross-entity links
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto('http://localhost:3000/en/products/unitree-g1-humanoid-robot-basic', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const qaLinks = await p.locator('a[href*="/qa/"]').count();
  const wikiLinks = await p.locator('a[href*="/wiki/"]').count();
  if (qaLinks >= 1) ok('product detail Q&A links: ' + qaLinks);
  else fail('product detail Q&A', '0 links');
  if (wikiLinks >= 1) ok('product detail Wiki links: ' + wikiLinks);
  else fail('product detail Wiki', '0 links');

  // 8. Search across entity types
  for (const q of ['unitree', 'ros2', 'humanoid', 'open source', 'spot']) {
    await p.goto('http://localhost:3000/en/search?q=' + q, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(800);
    const results = await p.locator('a[href*="/products/"], a[href*="/qa/"], a[href*="/wiki/"], a[href*="/projects/"]').count();
    if (results > 0) ok('search "' + q + '" → ' + results + ' entity links');
    else fail('search "' + q + '"', '0 results');
  }

  console.log('\n========== STRESS TEST RESULTS ==========');
  for (const t of tests) console.log(t);
  console.log('=========================================');
  console.log('PASSED: ' + result.passed);
  console.log('FAILED: ' + result.failed);
  if (result.issues.length) {
    console.log('\nISSUES:');
    for (const i of result.issues) console.log('  - ' + i);
  }
  await b.close();
})();
