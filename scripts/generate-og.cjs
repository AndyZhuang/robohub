// Generate OG image + PWA icons from inline SVG/HTML using Playwright
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const PUBLIC = 'D:/export/robohub/public';

const ogHtml = `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800;900&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#05070d;font-family:Inter,system-ui,sans-serif;position:relative;overflow:hidden;color:#fff}
  .grid{position:absolute;inset:0;
    background-image:linear-gradient(rgba(6,182,212,.09) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,.09) 1px,transparent 1px);
    background-size:52px 52px}
  .glow{position:absolute;inset:0;
    background:radial-gradient(circle at 22% 12%,rgba(6,182,212,.42),transparent 55%),
               radial-gradient(circle at 82% 28%,rgba(139,92,246,.38),transparent 50%),
               radial-gradient(circle at 50% 100%,rgba(59,130,246,.26),transparent 55%)}
  .wrap{position:relative;padding:76px 84px;height:100%;display:flex;flex-direction:column}
  .brand{display:flex;align-items:center;gap:16px;margin-bottom:auto}
  .logo{width:66px;height:66px;border-radius:18px;background:linear-gradient(135deg,#06b6d4,#3b82f6 55%,#8b5cf6);
    display:flex;align-items:center;justify-content:center;box-shadow:0 10px 34px rgba(6,182,212,.42)}
  .logo svg{width:36px;height:36px}
  .name{font-size:32px;font-weight:800;letter-spacing:-.4px}
  .name span{background:linear-gradient(90deg,#67e8f9,#60a5fa,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
  .pill{display:inline-flex;align-items:center;gap:9px;align-self:flex-start;padding:9px 20px;border-radius:999px;
    border:1px solid rgba(6,182,212,.42);background:rgba(6,182,212,.10);font-size:17px;font-weight:600;color:#67e8f9;margin-bottom:30px}
  .dot{width:8px;height:8px;border-radius:99px;background:#22d3ee;box-shadow:0 0 12px #22d3ee}
  h1{font-size:78px;line-height:1.02;font-weight:900;letter-spacing:-2.6px;max-width:960px}
  h1 em{font-style:normal;background:linear-gradient(92deg,#22d3ee 0%,#60a5fa 46%,#a78bfa 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
  .sub{margin-top:26px;font-size:26px;color:#94a3b8;max-width:900px;line-height:1.45;font-weight:400}
  .mods{margin-top:auto;display:flex;gap:12px;flex-wrap:wrap}
  .mod{padding:11px 22px;border-radius:13px;border:1px solid rgba(148,163,184,.24);background:rgba(15,23,42,.55);
    font-size:18px;font-weight:600;color:#cbd5e1;backdrop-filter:blur(8px)}
  .mod b{color:#fff;font-weight:700}
  .foot{position:absolute;right:84px;top:98px;font-size:20px;color:#94a3b8;font-weight:600}
</style></head>
<body>
  <div class="grid"></div><div class="glow"></div>
  <div class="wrap">
    <div class="brand">
      <div class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 7V4"/><circle cx="12" cy="2.5" r="1.2" fill="#fff"/><circle cx="9" cy="13" r="1.3" fill="#fff" stroke="none"/><circle cx="15" cy="13" r="1.3" fill="#fff" stroke="none"/></svg></div>
      <div class="name"><span>RoboHub</span></div>
    </div>
    <div class="pill"><span class="dot"></span>21 products · 15 Q&amp;A threads · 17 wiki articles · 12 open-source projects</div>
    <h1>The world's largest <em>vertical platform for robots</em></h1>
    <div class="sub">Marketplace · Technical Q&amp;A · Knowledge Base · Open-Source Projects · Community — all in one place, in 4 languages.</div>
    <div class="mods">
      <div class="mod"><b>Marketplace</b></div>
      <div class="mod"><b>Q&amp;A</b></div>
      <div class="mod"><b>Wiki</b></div>
      <div class="mod"><b>Open-Source</b></div>
      <div class="mod"><b>Community</b></div>
    </div>
    <div class="foot">robohub.ai</div>
  </div>
</body></html>`;

const iconSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#06b6d4"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#8b5cf6"/></linearGradient></defs>
<rect width="512" height="512" rx="112" fill="url(#g)"/>
<g fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"><rect x="132" y="176" width="248" height="180" rx="44"/><path d="M256 176v-36"/><circle cx="256" cy="126" r="16" fill="#fff" stroke="none"/></g>
<circle cx="204" cy="252" r="20" fill="#fff"/><circle cx="308" cy="252" r="20" fill="#fff"/>
<path d="M204 306h104" stroke="#fff" stroke-width="20" stroke-linecap="round"/></svg>`;

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });

  // OG image
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(ogHtml, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(PUBLIC, 'og.png') });
  console.log('og.png written');
  await ctx.close();

  // PWA icons
  for (const size of [192, 512]) {
    const c = await browser.newContext({ viewport: { width: size, height: size } });
    const p = await c.newPage();
    await p.setContent(`<body style="margin:0">${iconSvg(size)}</body>`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(PUBLIC, `icon-${size}.png`), omitBackground: true });
    console.log(`icon-${size}.png written`);
    await c.close();
  }

  await browser.close();
})();
