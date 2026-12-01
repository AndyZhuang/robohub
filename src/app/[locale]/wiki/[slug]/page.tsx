import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, Eye, GitFork, Download, Star } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatNumber, timeAgo, safeJson } from '@/lib/utils';
import { pageMeta } from '@/lib/seo';
import { articleSchema, breadcrumbSchema } from '@/lib/schemas';

export const dynamic = 'auto';
export async function generateStaticParams() {
  const rows = query<{ slug: string }>(`SELECT slug FROM wiki_pages`);
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const p = queryOne<any>(`SELECT title, excerpt, body, category FROM wiki_pages WHERE slug = ?`, [slug]);
  if (!p) return {};
  const desc = p.excerpt || p.body.replace(/[#*`>\[\]]/g, '').slice(0, 155);
  return pageMeta({
    locale: locale as Locale,
    path: `wiki/${slug}`,
    title: p.title,
    description: desc,
    type: 'article',
    keywords: [p.title, p.category, 'robotics', m.wiki.title].filter(Boolean) as string[],
    publishedTime: p.created_at,
    modifiedTime: p.updated_at,
  });
}

const CATEGORY_LABELS: Record<string, { en: string; zh: string }> = {
  robot: { en: 'Robot', zh: '机器人' },
  brand: { en: 'Brand', zh: '品牌' },
  technology: { en: 'Technology', zh: '技术' },
  standard: { en: 'Standard', zh: '标准' },
  tutorial: { en: 'Tutorial', zh: '教程' },
};

export default async function WikiArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const page = queryOne<any>(`SELECT * FROM wiki_pages WHERE slug = ?`, [slug]);
  if (!page) notFound();

  try { run('UPDATE wiki_pages SET view_count = view_count + 1 WHERE id = ?', [page.id]); } catch {}

  // Parse markdown-light (headings, paragraphs, code, lists)
  const body = page.body;
  const label = CATEGORY_LABELS[page.category] || { en: page.category, zh: page.category };

  // Related: same category
  const related = query<any>(`SELECT id, title, slug, excerpt FROM wiki_pages WHERE category = ? AND id != ? LIMIT 6`, [page.category, page.id]);

  const ldArticle = articleSchema({
    locale: locale as Locale,
    slug: page.slug,
    title: page.title,
    description: page.excerpt || page.title,
    body: page.body,
    datePublished: page.created_at,
    dateModified: page.updated_at,
    contributorCount: page.contributor_count,
    revisionCount: page.revision_count,
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `wiki/${page.slug}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.wiki, path: 'wiki' },
    { name: page.title, path: `wiki/${page.slug}` },
  ]);

  return (
    <div className="container py-8">
      <JsonLd data={[ldArticle, ldCrumbs]} />
      <Link href={`${prefix}/wiki`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.wiki.title}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <article className="lg:col-span-3">
          <div className="mb-4">
            <Badge variant="secondary" className="mb-2">{locale === 'zh' ? label.zh : label.en}</Badge>
            <h1 className="text-3xl md:text-4xl font-bold">{page.title}</h1>
            <p className="text-lg text-muted-foreground mt-2">{page.excerpt}</p>
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{formatNumber(page.view_count)} views</span>
              <span>Updated {timeAgo(page.updated_at)}</span>
            </div>
          </div>

          <Card>
            <CardContent className="p-8">
              <pre className="wiki-content whitespace-pre-wrap font-sans text-sm leading-relaxed">{body}</pre>
            </CardContent>
          </Card>
        </article>

        <aside className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">{messages.wiki.about_article}</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{messages.wiki.article_category}</dt>
                  <dd>{locale === 'zh' ? label.zh : label.en}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{messages.wiki.history}</dt>
                  <dd>{page.revision_count} {messages.wiki.revisions}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{messages.wiki.contributors}</dt>
                  <dd>{page.contributor_count}</dd>
                </div>
              </dl>
              <Button variant="outline" className="w-full mt-4">{messages.wiki.edit}</Button>
            </CardContent>
          </Card>

          {related.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> {messages.wiki.related}</h3>
                <div className="space-y-2">
                  {related.map((r) => (
                    <Link key={r.id} href={`${prefix}/wiki/${r.slug}`} className="block p-2 rounded hover:bg-muted">
                      <div className="text-sm font-medium line-clamp-1">{r.title}</div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function renderMarkdown(md: string): string {
  // Simple markdown to HTML (no external dep)
  let html = md;
  // Code blocks
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre class="bg-slate-950 text-slate-100 rounded-lg p-4 overflow-x-auto text-sm my-4"><code class="language-${lang}">${escapeHtml(code)}</code></pre>`;
  });
  // Headings
  html = html.replace(/^### (.*)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*)$/gm, '<h1>$1</h1>');
  // Lists
  html = html.replace(/^- (.*)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul class="list-disc list-inside my-3 space-y-1">${m}</ul>`);
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-slate-100 dark:bg-slate-800 text-pink-600 dark:text-pink-400 px-1.5 py-0.5 rounded text-[0.9em]">$1</code>');
  // Paragraphs
  html = html.split('\n\n').map((p) => {
    if (p.startsWith('<')) return p;
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
  return html;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
