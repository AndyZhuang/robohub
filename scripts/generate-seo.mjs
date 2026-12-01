/**
 * SEO/GEO asset generator for RoboHub.
 * Produces:
 *   public/sitemap.xml    — all locales × all pages, with xhtml:link alternates
 *   public/llms.txt       — llmstxt.org manifest for AI engines
 *   public/llms-full.txt  — full text corpus for AI engines
 *   public/feed.xml       — RSS 2.0 (latest content)
 *   public/sitemap-index.xml
 *
 * Run: node scripts/generate-seo.mjs
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://robohub.ai').replace(/\/$/, '');
const LOCALES = ['en', 'zh', 'ja', 'ko'];
const LOCALE_HREFLANG = { en: 'en', zh: 'zh-CN', ja: 'ja', ko: 'ko' };
const PUBLIC = path.join(process.cwd(), 'public');

const db = new DatabaseSync(path.join(process.cwd(), 'data', 'robohub.db'));

const products = db.prepare(`SELECT slug, name, tagline, description, price, currency, condition, updated_at, category_id FROM products WHERE status='active'`).all();
const wikis = db.prepare(`SELECT slug, title, excerpt, body, category, updated_at, created_at FROM wiki_pages`).all();
const questions = db.prepare(`SELECT id, title, body, tags, vote_count, answer_count, created_at, updated_at FROM questions`).all();
const projects = db.prepare(`SELECT slug, name, tagline, description, github_url, license, stars, category, updated_at FROM projects WHERE status='published'`).all();
const brands = db.prepare(`SELECT slug, name, country, description, product_count FROM brands`).all();
const categories = db.prepare(`SELECT slug, name, icon, description, product_count FROM categories`).all();
const discussions = db.prepare(`SELECT id, title, body, category, reply_count, vote_count, created_at FROM discussions`).all();

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const stripMd = (s) => String(s ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>[\]()|]/g, ' ').replace(/\s+/g, ' ').trim();
const iso = (t) => new Date(typeof t === 'number' ? t : Date.parse(t)).toISOString();

/* ------------------------------------------------------------------ */
/* 1. sitemap.xml                                                      */
/* ------------------------------------------------------------------ */
const STATIC_PATHS = [
  { path: '', priority: '1.0', changefreq: 'daily' },
  { path: 'products', priority: '0.9', changefreq: 'daily' },
  { path: 'qa', priority: '0.9', changefreq: 'daily' },
  { path: 'wiki', priority: '0.9', changefreq: 'daily' },
  { path: 'projects', priority: '0.9', changefreq: 'daily' },
  { path: 'community', priority: '0.8', changefreq: 'daily' },
  { path: 'ai', priority: '0.8', changefreq: 'weekly' },
  { path: 'search', priority: '0.4', changefreq: 'monthly' },
];

const urlEntries = [];
function addUrl(pathname, opts = {}) {
  const { priority = '0.7', changefreq = 'weekly', lastmod, type = null } = opts;
  for (const loc of LOCALES) {
    const locPath = pathname ? `/${loc}/${pathname}` : `/${loc}`;
    const alts = LOCALES.map((l) => {
      const p = pathname ? `/${l}/${pathname}` : `/${l}`;
      return `    <xhtml:link rel="alternate" hreflang="${LOCALE_HREFLANG[l]}" href="${esc(SITE_URL + p)}" />`;
    }).join('\n');
    urlEntries.push(`  <url>
    <loc>${esc(SITE_URL + locPath)}</loc>
${alts}
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + (pathname ? `/en/${pathname}` : '/en'))}" />
${lastmod ? `    <lastmod>${iso(lastmod)}</lastmod>\n` : ''}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`);
  }
}

for (const p of STATIC_PATHS) addUrl(p.path, { priority: p.priority, changefreq: p.changefreq });
for (const p of products) addUrl(`products/${p.slug}`, { priority: '0.8', changefreq: 'weekly', lastmod: p.updated_at });
for (const w of wikis) addUrl(`wiki/${w.slug}`, { priority: '0.8', changefreq: 'monthly', lastmod: w.updated_at });
for (const q of questions) addUrl(`qa/${q.id}`, { priority: '0.7', changefreq: 'weekly', lastmod: q.updated_at });
for (const p of projects) addUrl(`projects/${p.slug}`, { priority: '0.7', changefreq: 'weekly', lastmod: p.updated_at });
for (const b of brands) addUrl(`brands/${b.slug}`, { priority: '0.6', changefreq: 'monthly' });
for (const c of categories) addUrl(`categories/${c.slug}`, { priority: '0.6', changefreq: 'monthly' });
for (const a of ['help', 'contact', 'partners', 'api', 'advertise', 'privacy', 'terms', 'cookies']) {
  addUrl(`about/${a}`, { priority: '0.3', changefreq: 'yearly' });
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(PUBLIC, 'sitemap.xml'), sitemap, 'utf8');
console.log(`sitemap.xml: ${urlEntries.length} URLs`);

/* ------------------------------------------------------------------ */
/* 2. llms.txt  (llmstxt.org spec)                                     */
/* ------------------------------------------------------------------ */
const wikiIndex = wikis.map((w) => `- [${w.title}](${SITE_URL}/en/wiki/${w.slug}): ${w.excerpt}`).join('\n');
const productIndex = products.map((p) => `- [${p.name}](${SITE_URL}/en/products/${p.slug}): ${p.tagline} (${p.currency} ${(p.price / 100).toFixed(0)}, ${p.condition})`).join('\n');
const qaIndex = questions.map((q) => `- [${q.title}](${SITE_URL}/en/qa/${q.id}): ${q.answer_count} answers, ${q.vote_count} votes`).join('\n');
const projectIndex = projects.map((p) => `- [${p.name}](${SITE_URL}/en/projects/${p.slug}): ${p.tagline} (${p.license || 'open source'}, ${p.stars} stars) ${p.github_url ? `— ${p.github_url}` : ''}`).join('\n');
const brandIndex = brands.map((b) => `- [${b.name}](${SITE_URL}/en/brands/${b.slug}): ${b.country} — ${b.description}`).join('\n');

const llms = `# RoboHub

> RoboHub is the global vertical platform for the robotics industry. It combines five modules in one place: a **marketplace** for new/used/refurbished robots and components, a technical **Q&A forum**, a community-maintained **knowledge base (wiki)**, a catalogue of **open-source robotics projects**, and a **community** for discussions, showcases, help, news and jobs. Content is available in English, Chinese, Japanese and Korean.

RoboHub answers practical questions that buyers, integrators, researchers and makers actually ask: which robot arm fits a 5kg payload under \$20k, how to control Unitree G1 over ROS 2, what the current humanoid landscape looks like, which open-source arms can be forked.

## What RoboHub is used for
- Sourcing industrial arms, cobots, humanoids, quadrupeds, drones, grippers and software
- Troubleshooting ROS 2 / DDS / sim-to-real / joint design problems with peer answers
- Learning robotics standards, kinematics, SLAM, VLA models and safety norms
- Discovering and forking open-source robotics projects
- Hiring robotics engineers and finding collaborators

## Marketplace — robots & components
${productIndex}

## Knowledge base — robotics wiki
${wikiIndex}

## Q&A — technical questions with accepted answers
${qaIndex}

## Open-source projects
${projectIndex}

## Robot brands
${brandIndex}

## Optional
- [Full text corpus (llms-full.txt)](${SITE_URL}/llms-full.txt): every wiki article, question, answer and product spec in plain text, for RAG and model ingestion.
- [Sitemap](${SITE_URL}/sitemap.xml): every URL across all four languages.
- [JSON-LD structured data](${SITE_URL}/en): Product, TechArticle, QAPage, SoftwareSourceCode and BreadcrumbList schemas are embedded on every detail page.
- [AI assistant](${SITE_URL}/en/ai): a local rule-based assistant that parses category, payload, DOF, price and research intent from natural language.
- [RSS feed](${SITE_URL}/feed.xml): latest content.

## Languages
- English: ${SITE_URL}/en
- 中文: ${SITE_URL}/zh
- 日本語: ${SITE_URL}/ja
- 한국어: ${SITE_URL}/ko

## Optional
- [Contact](${SITE_URL}/en/about/contact)
- [About RoboHub](${SITE_URL}/en/about)
`;
fs.writeFileSync(path.join(PUBLIC, 'llms.txt'), llms, 'utf8');
console.log(`llms.txt: ${llms.length} chars`);

/* ------------------------------------------------------------------ */
/* 3. llms-full.txt — full corpus                                      */
/* ------------------------------------------------------------------ */
const full = [];
full.push(`# RoboHub — Full Content Corpus\n\n> Generated for AI retrieval. Every page's text content, no navigation chrome.\n`);
full.push(`## Marketplace (${products.length} listings)\n`);
for (const p of products) {
  full.push(`### ${p.name}\nURL: ${SITE_URL}/en/products/${p.slug}\nBrand: ${p.brand_name || '—'} | Model: ${p.model || '—'} | Price: ${p.currency} ${(p.price / 100).toFixed(0)} | Condition: ${p.condition}\n\n${p.description}\n`);
}
full.push(`\n## Wiki (${wikis.length} articles)\n`);
for (const w of wikis) {
  full.push(`### ${w.title}\nURL: ${SITE_URL}/en/wiki/${w.slug}\nCategory: ${w.category}\n\n${stripMd(w.body)}\n`);
}
full.push(`\n## Q&A (${questions.length} threads)\n`);
for (const q of questions) {
  const answers = db.prepare(`SELECT a.body, a.is_accepted, a.vote_count, u.name as author FROM answers a LEFT JOIN users u ON a.author_id=u.id WHERE a.question_id=? ORDER BY a.is_accepted DESC, a.vote_count DESC`).all(q.id);
  full.push(`### ${q.title}\nURL: ${SITE_URL}/en/qa/${q.id}\nTags: ${q.tags}\nVotes: ${q.vote_count} | Answers: ${q.answer_count}\n\n${q.body}\n`);
  for (const a of answers) {
    full.push(`\n**Answer${a.is_accepted ? ' (ACCEPTED)' : ''}** by ${a.author || 'Anonymous'} — ${a.vote_count} votes:\n${a.body}\n`);
  }
  full.push('\n');
}
full.push(`\n## Open-source projects (${projects.length})\n`);
for (const p of projects) {
  full.push(`### ${p.name}\nURL: ${SITE_URL}/en/projects/${p.slug}\nGitHub: ${p.github_url || '—'} | License: ${p.license || '—'} | Stars: ${p.stars}\n\n${p.description}\n`);
}
full.push(`\n## Brands (${brands.length})\n`);
for (const b of brands) {
  full.push(`### ${b.name} (${b.country})\n${b.description} — ${b.product_count} products listed.\n`);
}
full.push(`\n## Community discussions (${discussions.length})\n`);
for (const d of discussions) {
  full.push(`### ${d.title}\nURL: ${SITE_URL}/en/community#${d.id}\nCategory: ${d.category} | ${d.reply_count} replies | ${d.vote_count} votes\n\n${d.body}\n`);
}
const fullTxt = full.join('\n');
fs.writeFileSync(path.join(PUBLIC, 'llms-full.txt'), fullTxt, 'utf8');
console.log(`llms-full.txt: ${(fullTxt.length / 1024).toFixed(1)} KB`);

/* ------------------------------------------------------------------ */
/* 4. feed.xml — RSS 2.0                                               */
/* ------------------------------------------------------------------ */
const feedItems = [
  ...wikis.map((w) => ({ title: w.title, link: `${SITE_URL}/en/wiki/${w.slug}`, desc: w.excerpt, date: w.updated_at, cat: 'Wiki' })),
  ...questions.map((q) => ({ title: q.title, link: `${SITE_URL}/en/qa/${q.id}`, desc: stripMd(q.body).slice(0, 200), date: q.updated_at, cat: 'Q&A' })),
  ...projects.map((p) => ({ title: p.name, link: `${SITE_URL}/en/projects/${p.slug}`, desc: p.tagline, date: p.updated_at, cat: 'Open-Source' })),
  ...products.map((p) => ({ title: p.name, link: `${SITE_URL}/en/products/${p.slug}`, desc: p.tagline, date: p.updated_at, cat: 'Marketplace' })),
].sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 100);

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>RoboHub — Robotics Marketplace, Q&amp;A, Wiki &amp; Open-Source</title>
  <link>${SITE_URL}</link>
  <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
  <description>The global vertical platform for robots. Marketplace, technical Q&amp;A, knowledge base, open-source projects and community.</description>
  <language>en</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  <generator>RoboHub</generator>
${feedItems.map((i) => `  <item>
    <title>${esc(i.title)}</title>
    <link>${esc(i.link)}</link>
    <guid isPermaLink="true">${esc(i.link)}</guid>
    <category>${esc(i.cat)}</category>
    <description>${esc(i.desc)}</description>
    <pubDate>${new Date(i.date || Date.now()).toUTCString()}</pubDate>
  </item>`).join('\n')}
</channel>
</rss>
`;
fs.writeFileSync(path.join(PUBLIC, 'feed.xml'), rss, 'utf8');
console.log(`feed.xml: ${feedItems.length} items`);

console.log('\nDone.');
