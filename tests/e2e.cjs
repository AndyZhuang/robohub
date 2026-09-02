// RoboHub Comprehensive E2E Test Suite v2
// Run with: node tests/e2e.cjs
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const bugs = [];
const passed = [];

function pass(name, info = '') { passed.push({ name, info }); }
function fail(name, error, info = '') {
  bugs.push({ name, error: error.message || String(error), info });
  console.log(`  ❌ ${name}: ${error.message || error}`);
}
function section(name) { console.log(`\n${'='.repeat(60)}\n${name}\n${'='.repeat(60)}`); }
function assert(cond, name) { if (cond) pass(name); else fail(name, new Error('Assertion failed')); }

// Use consistent wait: domcontentloaded + 1.5s for hydration
async function loadPage(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(1500);
}

async function newCtx(browser, opts = {}) {
  return browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
}

async function run() {
  const browser = await chromium.launch();

  // ============================================================
  // TEST 1: Bilingual home
  // ============================================================
  section('TEST 1: Bilingual home page');
  for (const locale of ['en', 'zh']) {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    try {
      await loadPage(page, `/${locale}`);
      const title = await page.title();
      assert(title.includes('RoboHub'), `${locale} title contains RoboHub (${title.slice(0, 50)})`);

      const h1 = await page.locator('h1').first().textContent();
      assert(!!h1 && h1.length > 5, `${locale} h1 visible: ${h1?.slice(0, 40)}`);

      // Stats: check for the 4 stat numbers (21, 24, 15, 12)
      const statNumbers = await page.evaluate(() => {
        const numbers = ['21', '24', '15', '12'];
        return numbers.filter(n => document.body.textContent.includes(n)).length;
      });
      assert(statNumbers >= 4, `${locale} shows all 4 stat numbers (got ${statNumbers})`);

      // 5 pillars
      const pillars = ['Marketplace', 'Q&A', 'Wiki', 'Projects', 'Community'];
      let foundPillars = 0;
      for (const p of pillars) {
        if ((await page.locator(`text=${p}`).count()) > 0) foundPillars++;
      }
      assert(foundPillars >= 4, `${locale} shows pillars (got ${foundPillars}/5)`);

      // Hero CTAs
      const explore = await page.locator('text=/Explore Robots|浏览机器人/').count();
      assert(explore > 0, `${locale} has Explore CTA`);

      if (errors.length > 0) { fail(`${locale} console errors`, new Error(''), errors.join('; ')); }
    } catch (e) { fail(`${locale} home`, e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 2: Navigation - check hrefs
  // ============================================================
  section('TEST 2: Navigation links present');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en');
      const navLinks = {
        'Products': '/en/products',
        'Q&A': '/en/qa',
        'Wiki': '/en/wiki',
        'Projects': '/en/projects',
        'Community': '/en/community',
        'AI Assistant': '/en/ai',
      };
      for (const [label, expectedHref] of Object.entries(navLinks)) {
        const link = page.locator(`header a[href="${expectedHref}"]`).first();
        const count = await link.count();
        assert(count > 0, `Header has link to ${label} (${expectedHref})`);
      }
      if (errors.length > 0) { fail('Nav console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Nav check', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 3: Marketplace
  // ============================================================
  section('TEST 3: Marketplace');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/products');
      const productCount = await page.locator('a[href^="/en/products/"]').count();
      assert(productCount >= 10, `Products list has ≥10 items (got ${productCount})`);

      // Filter by category
      const filterLink = page.locator('a[href="/en/products?category=humanoid"]').first();
      const filterCount = await filterLink.count();
      assert(filterCount > 0, 'Humanoid filter link present');

      // Product detail
      const firstProductHref = await page.locator('a[href^="/en/products/"]').first().getAttribute('href');
      assert(firstProductHref && firstProductHref.length > 20, `First product href valid (${firstProductHref})`);

      await loadPage(page, firstProductHref);
      const h1 = await page.locator('h1').first().textContent();
      assert(!!h1 && h1.length > 5, `Product detail h1: ${h1?.slice(0, 50)}`);
      const priceVisible = await page.locator('text=/\\$/').count();
      assert(priceVisible > 0, 'Price ($) visible on detail page');
      const rfqBtn = await page.locator('text=/Request Quote/').count();
      assert(rfqBtn > 0, 'Request Quote button present');
      const specsVisible = await page.locator('text=/Specifications/').count();
      assert(specsVisible > 0, 'Specifications section present');

      if (errors.length > 0) { fail('Marketplace console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Marketplace', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 4: Q&A
  // ============================================================
  section('TEST 4: Q&A Forum');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/qa');
      const qCount = await page.locator('a[href^="/en/qa/"]').count();
      assert(qCount >= 5, `Q&A list has ≥5 questions (got ${qCount})`);

      // First question (skip /qa/ask which is the form)
      const qLinks = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a[href^="/en/qa/"]'))
          .map(a => a.getAttribute('href'))
          .filter(h => h && !h.endsWith('/ask') && !h.endsWith('/qa/'));
      });
      assert(qLinks.length >= 5, `Q&A has ≥5 question links (got ${qLinks.length})`);
      const firstHref = qLinks[0];
      assert(!!firstHref, `First question href: ${firstHref}`);
      await loadPage(page, firstHref);
      const qTitle = await page.locator('h1').first().textContent();
      assert(qTitle.length > 10, `Question title: ${qTitle.slice(0, 50)}`);
      // The page shows "{N} {messages.qa.answers}" (Answers or 回答)
      const ansVisible = await page.locator('text=/Answers|回答/').count();
      assert(ansVisible > 0, 'Answers count shown');

      // Ask form
      await loadPage(page, '/en/qa/ask');
      const titleInput = await page.locator('input[id="title"]').count();
      const bodyTextarea = await page.locator('textarea[id="body"]').count();
      assert(titleInput === 1, 'Ask form has title input');
      assert(bodyTextarea === 1, 'Ask form has body textarea');

      if (errors.length > 0) { fail('Q&A console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Q&A', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 5: Wiki
  // ============================================================
  section('TEST 5: Wiki');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/wiki');
      const articleCount = await page.locator('a[href^="/en/wiki/"]').count();
      assert(articleCount >= 10, `Wiki has ≥10 articles (got ${articleCount})`);

      // Click first article (find the longest h2 article)
      const firstArticle = page.locator('a[href^="/en/wiki/"]').first();
      const firstHref = await firstArticle.getAttribute('href');
      await loadPage(page, firstHref);
      const h1 = await page.locator('h1').first().textContent();
      assert(h1.length > 5, `Wiki article h1: ${h1.slice(0, 50)}`);
      // Body should have rendered markdown (h2, h3, lists, etc.)
      const h2Count = await page.locator('h2').count();
      const h3Count = await page.locator('h3').count();
      assert(h2Count + h3Count > 0, `Wiki article has subsections (h2:${h2Count} h3:${h3Count})`);

      if (errors.length > 0) { fail('Wiki console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Wiki', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 6: Projects
  // ============================================================
  section('TEST 6: Open-Source Projects');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/projects');
      const pCount = await page.locator('a[href^="/en/projects/"]').count();
      assert(pCount >= 5, `Projects list has ≥5 items (got ${pCount})`);

      const firstHref = await page.locator('a[href^="/en/projects/"]').first().getAttribute('href');
      await loadPage(page, firstHref);
      const h1 = await page.locator('h1').first().textContent();
      assert(h1.length > 3, `Project h1: ${h1.slice(0, 50)}`);
      const githubBtn = await page.locator('a[href*="github.com"]').count();
      assert(githubBtn > 0, 'GitHub link present');

      if (errors.length > 0) { fail('Projects console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Projects', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 7: Community
  // ============================================================
  section('TEST 7: Community');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/community');
      const h1 = await page.locator('h1').first().textContent();
      assert(h1.length > 3, `Community h1: ${h1.slice(0, 50)}`);
      // Look for discussion titles (h2 elements are section headers in community)
      const sectionHeaders = await page.locator('h2').count();
      assert(sectionHeaders >= 3, `Community has category sections (got ${sectionHeaders})`);

      if (errors.length > 0) { fail('Community console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Community', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 8: AI Assistant
  // ============================================================
  section('TEST 8: AI Assistant');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/ai');
      // Initial greeting
      const greeting = await page.locator('text=/RoboHub AI/').count();
      assert(greeting > 0, 'AI shows RoboHub AI greeting');

      // Type and submit
      const input = page.locator('input[placeholder*="robot"]');
      if (await input.count() > 0) {
        await input.fill('6-DOF cobot 5kg payload');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(3000);

        const userMsg = await page.locator('text=/6-DOF cobot/').count();
        assert(userMsg > 0, 'User message appears');

        // AI response should mention something
        const aiText = await page.locator('text=/found|recommend|robot|payload|DOF|cobot/i').count();
        assert(aiText > 0, 'AI response appears');
      } else {
        fail('AI input field', new Error('Input not found'));
      }

      if (errors.length > 0) { fail('AI console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('AI', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 9: Search
  // ============================================================
  section('TEST 9: Global Search');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/search?q=unitree');
      const results = await page.locator('a[href*="/products/"], a[href*="/qa/"], a[href*="/wiki/"], a[href*="/projects/"]').count();
      assert(results >= 5, `Search "unitree" has ≥5 results (got ${results})`);

      await loadPage(page, '/en/search?q=nonexistent_xyz_zzz');
      const noResults = await page.locator('text=/No results/').count();
      assert(noResults > 0, 'Empty search shows "No results"');

      if (errors.length > 0) { fail('Search console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Search', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 10: Auth
  // ============================================================
  section('TEST 10: Auth UI');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      await loadPage(page, '/en/auth/login');
      const email = await page.locator('input[type="email"]').count();
      const pw = await page.locator('input[type="password"]').count();
      assert(email === 1, 'Login has email field');
      assert(pw === 1, 'Login has password field');

      await loadPage(page, '/en/auth/register');
      const name = await page.locator('input[id="name"]').count();
      assert(name === 1, 'Register has name field');

      if (errors.length > 0) { fail('Auth console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Auth', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 11: 404
  // ============================================================
  section('TEST 11: 404 / Invalid routes');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      const r1 = await page.goto(`${BASE}/en/products/fake-product-xyz12345`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(e => null);
      assert(r1 && r1.status() === 404, `Fake product 404 (got ${r1?.status()})`);

      const r2 = await page.goto(`${BASE}/en/qa/fake-question-xyz12345`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(e => null);
      assert(r2 && r2.status() === 404, `Fake question 404 (got ${r2?.status()})`);

      const r3 = await page.goto(`${BASE}/en/wiki/fake-article-xyz12345`, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(e => null);
      assert(r3 && r3.status() === 404, `Fake wiki 404 (got ${r3?.status()})`);

      if (errors.length > 0) { fail('404 console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('404', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 12: Mobile
  // ============================================================
  section('TEST 12: Mobile viewport');
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    try {
      for (const path of ['/en', '/en/products', '/en/qa', '/en/wiki', '/en/projects', '/en/community', '/en/ai']) {
        await loadPage(page, path);
        const bodyText = await page.evaluate(() => document.body.innerText.length);
        assert(bodyText > 200, `${path} renders on mobile (${bodyText} chars)`);
      }
      if (errors.length > 0) { fail('Mobile console errors', new Error(''), errors.join('; ')); }
    } catch (e) { fail('Mobile', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 13: SEO
  // ============================================================
  section('TEST 13: SEO');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    try {
      await loadPage(page, '/en');
      const title = await page.title();
      assert(title.includes('RoboHub'), `Title: ${title}`);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      assert(desc && desc.length > 30, `Description meta: ${desc?.slice(0, 50)}...`);
      const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
      assert(ogTitle && ogTitle.includes('RoboHub'), `OG title: ${ogTitle}`);
      const ogImage = await page.locator('meta[property="og:image"]').count();
      // og:image is optional; just check it doesn't crash
    } catch (e) { fail('SEO', e); }
    await ctx.close();
  }

  // ============================================================
  // TEST 14: API endpoints
  // ============================================================
  section('TEST 14: API endpoints');
  {
    try {
      const r1 = await fetch(`${BASE}/api/search?q=unitree`);
      const d1 = await r1.json();
      assert(r1.status === 200 && d1.results?.length > 0, `GET /api/search returns results (${d1.results?.length})`);

      const r2 = await fetch(`${BASE}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'humanoid for research', locale: 'en' })
      });
      const d2 = await r2.json();
      assert(r2.status === 200 && d2.message, `POST /api/ai returns message (${d2.message?.slice(0, 40)})`);

      // Edge: empty query
      const r3 = await fetch(`${BASE}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '', locale: 'en' })
      });
      const d3 = await r3.json();
      assert(r3.status === 200 || r3.status === 400, `POST /api/ai empty query returns ${r3.status}`);
    } catch (e) { fail('API', e); }
  }

  // ============================================================
  // TEST 15: Page performance (basic)
  // ============================================================
  section('TEST 15: Page load performance');
  {
    const ctx = await newCtx(browser);
    const page = await ctx.newPage();
    try {
      for (const path of ['/en', '/en/products', '/en/qa', '/en/wiki', '/en/projects']) {
        const t0 = Date.now();
        await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
        const elapsed = Date.now() - t0;
        assert(elapsed < 10000, `${path} loads in <10s (${elapsed}ms)`);
      }
    } catch (e) { fail('Performance', e); }
    await ctx.close();
  }

  // ============================================================
  // Summary
  // ============================================================
  await browser.close();

  console.log(`\n${'='.repeat(60)}`);
  console.log(`RESULTS: ${passed.length} passed, ${bugs.length} failed`);
  console.log('='.repeat(60));
  if (bugs.length > 0) {
    console.log('\nFAILURES:');
    for (const b of bugs) {
      console.log(`\n❌ ${b.name}`);
      if (b.error) console.log(`   ${b.error}`);
      if (b.info) console.log(`   info: ${b.info.slice(0, 200)}`);
    }
  }
  process.exit(bugs.length > 0 ? 1 : 0);
}

run().catch(e => { console.error('FATAL:', e); process.exit(1); });
