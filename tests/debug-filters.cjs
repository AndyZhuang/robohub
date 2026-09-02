const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  // Test category filter
  await page.goto('http://localhost:3000/en/products?category=humanoid', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const cards = await page.locator('a[href^="/en/products/"]').count();
  console.log('humanoid product cards:', cards);
  // Check actual cards on the page
  const cardTexts = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a[href^="/en/products/"]')).slice(0, 5).map(a => a.textContent.trim().slice(0, 40));
  });
  console.log('First cards:', cardTexts);
  // Check robots-and-parts count from header
  const robotsHeader = await page.locator('text=/Robots.*Parts/').count();
  console.log('Robots Parts header:', robotsHeader);

  // Test product detail Q&A
  await page.goto('http://localhost:3000/en/products/unitree-g1-humanoid-robot-basic', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const qaLinks = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href*="/qa/"]')).map(a => a.href)
  );
  console.log('Q&A links on product:', qaLinks);
  const allLinks = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a')).filter(a => a.href.includes('qa')).map(a => ({href: a.href, text: a.textContent.trim().slice(0, 30)}))
  );
  console.log('All qa links:', allLinks);

  await browser.close();
})();
