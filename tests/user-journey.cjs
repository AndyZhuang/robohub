// Real User Journey Test v2 — uses page.goto for reliable navigation
// + uses page.evaluate to extract URLs for cross-page linkage
const { chromium } = require('playwright');
const BASE = 'http://localhost:3000';
const bugs = [];
const passed = [];

function pass(n) { passed.push(n); }
function fail(n, e) { bugs.push({ n, e: e.message || String(e) }); console.log(`  ❌ ${n}: ${e.message || e}`); }
function section(n) { console.log(`\n${'='.repeat(60)}\n${n}\n${'='.repeat(60)}`); }
function assert(c, n) { c ? pass(n) : fail(n, new Error('assert failed')); }

async function load(page, p) {
  await page.goto(`${BASE}${p}`, { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(1500);
}

async function run() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  // ============================================================
  // Journey 1: New user exploring the platform
  // ============================================================
  section('Journey 1: Home → Products → Product detail → Back');
  try {
    // Home: verify it has the expected structure
    await load(page, '/en');
    const heroExists = await page.locator('h1').first().isVisible();
    assert(heroExists, 'Home h1 visible');

    // Get all product hrefs to navigate to
    await load(page, '/en/products');
    const productCount = await page.locator('a[href^="/en/products/"]').count();
    assert(productCount >= 5, `Products list has ≥5 items (${productCount})`);

    // Pick first product
    const firstProductHref = await page.locator('a[href^="/en/products/"]').first().getAttribute('href');
    assert(!!firstProductHref, `First product href: ${firstProductHref}`);

    // Navigate to product
    await load(page, firstProductHref);
    const productH1 = await page.locator('h1').first().textContent();
    assert(productH1.length > 5, `Product h1: ${productH1.slice(0, 50)}`);

    // Verify "Request Quote" button
    const rfqBtn = await page.locator('a').filter({ hasText: 'Request Quote' }).count();
    assert(rfqBtn > 0, 'Request Quote button present');

    // Verify Specifications section
    const specsText = await page.locator('text=/Specifications/').count();
    assert(specsText > 0, 'Specifications section present');

    // Verify Related section
    const related = await page.locator('text=/Related/').count();
    assert(related > 0, 'Related section present');

    // Test filter works: navigate with brand filter
    await load(page, '/en/products?brand=kuka');
    const filteredCount = await page.locator('a[href^="/en/products/"]').count();
    assert(filteredCount >= 1, `Brand filter returns ≥1 result (${filteredCount})`);

    // Test filter by condition
    await load(page, '/en/products?condition=used');
    const usedCount = await page.locator('a[href^="/en/products/"]').count();
    assert(usedCount >= 1, `Condition filter returns ≥1 result (${usedCount})`);

    // Test filter by category
    await load(page, '/en/products?category=humanoid');
    const humanoidCount = await page.locator('a[href^="/en/products/"]').count();
    assert(humanoidCount >= 1, `Category filter returns ≥1 result (${humanoidCount})`);
  } catch (e) { fail('Journey 1', e); }

  // ============================================================
  // Journey 2: Wiki reading flow
  // ============================================================
  section('Journey 2: Wiki reading flow');
  try {
    await load(page, '/en/wiki');
    const wikiH1 = await page.locator('h1').first().textContent();
    assert(wikiH1.length > 3, `Wiki list h1: ${wikiH1.slice(0, 50)}`);

    // Get article links
    const articleHrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href^="/en/wiki/"]')).map(a => a.getAttribute('href'))
    );
    assert(articleHrefs.length >= 10, `Wiki has ≥10 articles (${articleHrefs.length})`);

    // Open ROS article
    await load(page, '/en/wiki/ros-robot-operating-system');
    const rosTitle = await page.locator('h1').first().textContent();
    assert(rosTitle.includes('ROS') || rosTitle.length > 5, `ROS article: ${rosTitle.slice(0, 50)}`);
    const rosH2Count = await page.locator('h2').count();
    assert(rosH2Count > 0, `ROS article has ${rosH2Count} h2 sections`);

    // Open China ecosystem
    await load(page, '/en/wiki/china-robotics-ecosystem');
    const chinaTitle = await page.locator('h1').first().textContent();
    assert(chinaTitle.includes('China'), `China article: ${chinaTitle.slice(0, 50)}`);

    // Open humanoid state
    await load(page, '/en/wiki/humanoid-robotics-state-2026');
    const stateTitle = await page.locator('h1').first().textContent();
    assert(stateTitle.length > 5, `Humanoid state article: ${stateTitle.slice(0, 50)}`);

    // Open Unitree G1 article
    await load(page, '/en/wiki/unitree-g1');
    const g1Title = await page.locator('h1').first().textContent();
    assert(g1Title.includes('G1') || g1Title.includes('Unitree'), `G1 article: ${g1Title.slice(0, 50)}`);
  } catch (e) { fail('Journey 2', e); }

  // ============================================================
  // Journey 3: Q&A flow
  // ============================================================
  section('Journey 3: Q&A flow');
  try {
    await load(page, '/en/qa');
    const qHrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a[href^="/en/qa/"]'))
        .map(a => a.getAttribute('href'))
        .filter(h => h && !h.endsWith('/ask') && !h.endsWith('/qa/'))
    );
    assert(qHrefs.length >= 5, `Q&A has ≥5 questions (${qHrefs.length})`);

    // Open first 3 questions
    for (let i = 0; i < Math.min(3, qHrefs.length); i++) {
      await load(page, qHrefs[i]);
      const qTitle = await page.locator('h1').first().textContent();
      assert(qTitle.length > 10, `Q${i+1}: ${qTitle.slice(0, 50)}`);
      // Verify "Answers" appears somewhere
      const hasAnswers = await page.locator('h2').filter({ hasText: /\d+ Answer/ }).count();
      assert(hasAnswers > 0, `Q${i+1} has answer count heading`);
    }

    // Ask page form
    await load(page, '/en/qa/ask');
    const titleInput = await page.locator('input[id="title"]').count();
    const bodyTextarea = await page.locator('textarea[id="body"]').count();
    assert(titleInput === 1, 'Ask form has title input');
    assert(bodyTextarea === 1, 'Ask form has body textarea');
  } catch (e) { fail('Journey 3', e); }

  // ============================================================
  // Journey 4: Search across all entity types
  // ============================================================
  section('Journey 4: Search workflow');
  try {
    // Search for products
    await load(page, '/en/search?q=unitree');
    const productResults = await page.locator('a[href*="/products/"]').count();
    assert(productResults >= 1, `Search "unitree" has products (${productResults})`);

    // Search for Q&A
    await load(page, '/en/search?q=ros2');
    const qaResults = await page.locator('a[href*="/qa/"]').count();
    assert(qaResults >= 1, `Search "ros2" has Q&A (${qaResults})`);

    // Search for wiki
    await load(page, '/en/search?q=humanoid');
    const wikiResults = await page.locator('a[href*="/wiki/"]').count();
    assert(wikiResults >= 1, `Search "humanoid" has wiki (${wikiResults})`);

    // Search for projects
    await load(page, '/en/search?q=open+source');
    const projectResults = await page.locator('a[href*="/projects/"]').count();
    assert(projectResults >= 1, `Search "open source" has projects (${projectResults})`);

    // Empty search
    await load(page, '/en/search?q=zzznonexistent_xyz_qqq');
    const noResults = await page.locator('text=/No results/').count();
    assert(noResults > 0, 'Empty search shows "No results"');
  } catch (e) { fail('Journey 4', e); }

  // ============================================================
  // Journey 5: AI Assistant interactive
  // ============================================================
  section('Journey 5: AI Assistant');
  try {
    await load(page, '/en/ai');
    const initialGreeting = await page.locator('text=/RoboHub AI/').count();
    assert(initialGreeting > 0, 'AI shows RoboHub AI greeting');

    // Find example buttons
    const exampleTexts = await page.evaluate(() =>
      Array.from(document.querySelectorAll('button'))
        .filter(b => b.textContent && (b.textContent.includes('cobot') || b.textContent.includes('humanoid') || b.textContent.includes('Unitree')))
        .map(b => b.textContent.trim())
        .slice(0, 3)
    );
    assert(exampleTexts.length > 0, `Found ${exampleTexts.length} example buttons`);

    // Click first example
    if (exampleTexts.length > 0) {
      const exampleText = exampleTexts[0];
      await page.locator('button').filter({ hasText: exampleText }).first().click();
      await page.waitForTimeout(3000);
      const userMsg = await page.locator(`text=${exampleText}`).count();
      assert(userMsg > 0, `Example click: ${exampleText}`);
    }

    // Type custom query
    const input = page.locator('input[placeholder*="robot"]');
    await input.fill('6-DOF cobot 5kg payload under 20k');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    const customUserMsg = await page.locator('text=/6-DOF cobot/').count();
    assert(customUserMsg > 0, 'Custom query appeared');
    const aiText = await page.locator('text=/found|recommend|robot|payload|cobot|humanoid|DOF/i').count();
    assert(aiText > 0, 'AI response appeared');
  } catch (e) { fail('Journey 5', e); }

  // ============================================================
  // Journey 6: Language switch EN ↔ ZH
  // ============================================================
  section('Journey 6: Language switcher');
  try {
    await load(page, '/en/products');
    // The locale switcher is in the header — a button with text "中文" or "English"
    const zhBtn = page.locator('header button').filter({ hasText: '中文' }).first();
    if (await zhBtn.count() > 0) {
      await zhBtn.click();
      await page.waitForTimeout(1500);
      // URL should now be /zh/products
      const url = page.url();
      assert(url.includes('/zh/'), `Switched to ZH (url: ${url})`);
      // Verify Chinese content
      const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 500));
      const hasChinese = /[\u4e00-\u9fff]/.test(bodyText);
      assert(hasChinese, 'ZH page has Chinese characters');
    } else {
      fail('ZH button not found', new Error('No 中文 button in header'));
    }

    // Switch back to EN
    await load(page, '/zh/products');
    const enBtn = page.locator('header button').filter({ hasText: 'English' }).first();
    if (await enBtn.count() > 0) {
      await enBtn.click();
      await page.waitForTimeout(1500);
      const url = page.url();
      assert(url.includes('/en/'), `Switched back to EN (url: ${url})`);
    }
  } catch (e) { fail('Journey 6', e); }

  // ============================================================
  // Journey 7: Auth flow
  // ============================================================
  section('Journey 7: Auth flow');
  try {
    await load(page, '/en/auth/login');
    const loginForm = await page.locator('form, input[type="email"]').count();
    assert(loginForm > 0, 'Login form present');

    // Click sign up link
    const signupLink = page.locator('a[href*="/auth/register"]').first();
    const signupHref = await signupLink.getAttribute('href');
    assert(!!signupHref, 'Sign up link has href');
    await load(page, signupHref);
    const regForm = await page.locator('input[id="name"]').count();
    assert(regForm > 0, 'Register form has name field');

    // Back to login
    const signinLink = page.locator('a[href*="/auth/login"]').first();
    const signinHref = await signinLink.getAttribute('href');
    assert(!!signinHref, 'Back to sign in link has href');
  } catch (e) { fail('Journey 7', e); }

  // ============================================================
  // Journey 8: Cross-entity linking
  // ============================================================
  section('Journey 8: Cross-entity links work');
  try {
    // Product detail should link to Q&A, Wiki, Projects
    await load(page, '/en/products/unitree-g1-humanoid-robot-basic');
    const relatedWiki = await page.locator('a[href*="/wiki/"]').count();
    const relatedQA = await page.locator('a[href*="/qa/"]').count();
    assert(relatedWiki > 0, `Product → Wiki links (${relatedWiki})`);
    assert(relatedQA > 0, `Product → Q&A links (${relatedQA})`);

    // Wiki article should link to related articles
    await load(page, '/en/wiki/ros-robot-operating-system');
    const relatedArticles = await page.locator('aside a[href*="/wiki/"]').count();
    assert(relatedArticles > 0, `Wiki article → related articles (${relatedArticles})`);
  } catch (e) { fail('Journey 8', e); }

  // ============================================================
  // Journey 9: Project → GitHub external link
  // ============================================================
  section('Journey 9: Project GitHub link');
  try {
    await load(page, '/en/projects/microban');
    const githubLink = page.locator('a[href*="github.com"]').first();
    const href = await githubLink.getAttribute('href');
    assert(!!href && href.includes('github.com'), `Project GitHub link (${href})`);
  } catch (e) { fail('Journey 9', e); }

  // ============================================================
  // Journey 10: API endpoints respond correctly
  // ============================================================
  section('Journey 10: API endpoints');
  try {
    // Search API
    const r1 = await fetch(`${BASE}/api/search?q=unitree`);
    const d1 = await r1.json();
    assert(r1.status === 200, `GET /api/search returns 200`);
    assert(d1.results?.length > 0, `Search API returns results (${d1.results?.length})`);

    // AI API
    const r2 = await fetch(`${BASE}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'humanoid for research', locale: 'en' }),
    });
    const d2 = await r2.json();
    assert(r2.status === 200, `POST /api/ai returns 200`);
    assert(!!d2.message, 'AI API returns message');

    // AI API empty query
    const r3 = await fetch(`${BASE}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '', locale: 'en' }),
    });
    const d3 = await r3.json();
    assert(r3.status === 200 || r3.status === 400, `POST /api/ai empty query handled (${r3.status})`);

    // Search API empty
    const r4 = await fetch(`${BASE}/api/search?q=`);
    assert(r4.status === 200, `GET /api/search empty returns 200`);
  } catch (e) { fail('Journey 10', e); }

  // ============================================================
  // Journey 11: Error handling
  // ============================================================
  section('Journey 11: 404 pages render properly');
  try {
    const r1 = await page.goto(`${BASE}/en/products/totally-fake-slug-xyz-abc-12345`, { waitUntil: 'domcontentloaded' });
    assert(r1.status() === 404, `Non-existent product returns 404`);

    const r2 = await page.goto(`${BASE}/en/qa/fake-question-id-xyz-999`, { waitUntil: 'domcontentloaded' });
    assert(r2.status() === 404, `Non-existent question returns 404`);

    const r3 = await page.goto(`${BASE}/en/wiki/fake-article-zzz-888`, { waitUntil: 'domcontentloaded' });
    assert(r3.status() === 404, `Non-existent wiki returns 404`);

    const r4 = await page.goto(`${BASE}/en/projects/fake-project-xxx-777`, { waitUntil: 'domcontentloaded' });
    assert(r4.status() === 404, `Non-existent project returns 404`);

    // 404 page should be a proper Next.js not-found page (not a 200 with "Not Found" text)
    const r5 = await page.goto(`${BASE}/en/products/another-fake-12345`, { waitUntil: 'domcontentloaded' });
    assert(r5.status() === 404, 'Another fake product 404');
  } catch (e) { fail('Journey 11', e); }

  await browser.close();

  console.log(`\n${'='.repeat(60)}`);
  console.log(`USER JOURNEY: ${passed.length} passed, ${bugs.length} failed`);
  console.log('='.repeat(60));
  for (const b of bugs) {
    console.log(`  ❌ ${b.n}: ${b.e}`);
  }
  process.exit(bugs.length > 0 ? 1 : 0);
}

run().catch(e => { console.error('FATAL:', e); process.exit(1); });
