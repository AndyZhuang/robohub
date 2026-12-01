import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageSquare, BookOpen, Code2, MapPin, Calendar, Package, Tag } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice, safeJson, parseTags, timeAgo } from '@/lib/utils';
import { pageMeta } from '@/lib/seo';
import { productSchema, breadcrumbSchema } from '@/lib/schemas';

export const dynamic = 'auto';
export async function generateStaticParams() {
  const rows = query<{ slug: string }>(`SELECT slug FROM products WHERE status = 'active'`);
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
  const p = queryOne<any>(
    `SELECT p.*, b.name as brand_name, c.name as category_name
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.slug = ?`,
    [slug]
  );
  if (!p) return {};
  const desc = p.description?.slice(0, 155) || p.tagline || '';
  const tags = parseTags(p.tags);
  return pageMeta({
    locale: locale as Locale,
    path: `products/${slug}`,
    title: `${p.name} — ${p.brand_name || ''} ${m.product.title}`.trim(),
    description: desc,
    type: 'website',
    keywords: [p.name, p.model, p.brand_name, p.category_name, ...tags].filter(Boolean) as string[],
    modifiedTime: p.updated_at,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const t = messages;
  const prefix = `/${locale}`;

  const product = queryOne<any>(
    `SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.website as brand_website,
            c.name as category_name, c.icon as category_icon, c.slug as category_slug
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.slug = ?`,
    [slug]
  );
  if (!product) notFound();

  // Increment view count (async, fire-and-forget in real app)
  try { run('UPDATE products SET view_count = view_count + 1 WHERE id = ?', [product.id]); } catch {}

  const specs = safeJson<Record<string, any>>(product.specs_json, {});
  const tags = parseTags(product.tags);

  // Related: same brand or category
  const related = query<any>(
    `SELECT p.id, p.name, p.slug, p.tagline, p.price, p.currency, p.specs_json, p.condition, p.model, b.name as brand_name
     FROM products p LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.status = 'active' AND p.id != ? AND (p.brand_id = ? OR p.category_id = ?)
     LIMIT 4`,
    [product.id, product.brand_id, product.category_id]
  );

  // Related Q&A — match by product tags + brand short name + model short token
  const productTags = parseTags(product.tags);
  const brandShort = (product.brand_name || '').split(/\s+/)[0] || '';
  const modelShort = (product.model || '').split(/\s+/)[0] || '';
  // Build a list of search tokens, deduped, dropping anything < 3 chars (avoids spurious matches)
  const tokens = [...new Set([...productTags, brandShort, modelShort].filter((t) => t && t.length >= 3))];
  let relatedQ: any[] = [];
  if (tokens.length > 0) {
    const matchClauses = tokens.map(() => '(title LIKE ? OR body LIKE ? OR tags LIKE ?)').join(' OR ');
    const matchParams = tokens.flatMap((t) => [`%${t}%`, `%${t}%`, `%"${t}"%`]);
    relatedQ = query<any>(
      `SELECT id, title, vote_count, answer_count FROM questions
       WHERE ${matchClauses}
       ORDER BY vote_count DESC LIMIT 3`,
      matchParams
    );
  }

  // Related Wiki — match by brand short name + category name + product tags
  let relatedWiki: any[] = [];
  if (tokens.length > 0) {
    const wikiTokens = [...new Set([brandShort, product.category_name, ...productTags].filter((t) => t && t.length >= 3))];
    const wikiClauses = wikiTokens.map(() => '(title LIKE ? OR body LIKE ? OR category LIKE ?)').join(' OR ');
    const wikiParams = wikiTokens.flatMap((t) => [`%${t}%`, `%${t}%`, `%${t}%`]);
    relatedWiki = query<any>(
      `SELECT id, title, slug, excerpt FROM wiki_pages
       WHERE ${wikiClauses}
       ORDER BY view_count DESC LIMIT 3`,
      wikiParams
    );
  }

  const ldProduct = productSchema({
    locale: locale as Locale,
    slug: product.slug,
    name: product.name,
    description: product.description || product.tagline || product.name,
    brand: product.brand_name || 'RoboHub',
    category: product.category_name || 'Robot',
    price: product.price,
    currency: product.currency || 'USD',
    condition: product.condition,
    location: product.location,
    rating: product.rating,
    reviewCount: product.review_count,
    dateModified: product.updated_at,
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `products/${product.slug}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.products, path: 'products' },
    { name: product.name, path: `products/${product.slug}` },
  ]);

  return (
    <div className="container py-8">
      <JsonLd data={[ldProduct, ldCrumbs]} />
      <Link href={`${prefix}/products`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {messages.product.all_products}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video rounded-2xl bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-violet-500/10 dark:from-cyan-500/20 dark:via-blue-500/20 dark:to-violet-500/20 flex items-center justify-center relative overflow-hidden border">
            <div className="absolute inset-0 hero-grid opacity-50" />
            <span className="text-[10rem] drop-shadow-2xl relative">{product.condition === 'used' ? '🦾' : product.condition === 'refurbished' ? '♻️' : '🤖'}</span>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {product.condition === 'used' && <Badge variant="warning">{t.product.condition_used}</Badge>}
              {product.condition === 'refurbished' && <Badge variant="success">{t.product.condition_refurbished}</Badge>}
              {product.condition === 'new' && <Badge>{t.product.condition_new}</Badge>}
              {product.category_icon && <Badge variant="outline">{product.category_icon} {product.category_name}</Badge>}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold mb-2 tracking-tight">{product.name}</h1>
            <p className="text-lg text-muted-foreground">{product.tagline}</p>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60"><MapPin className="w-3.5 h-3.5" />{product.location || '—'}</span>
              {product.year && <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60"><Calendar className="w-3.5 h-3.5" />{product.year}</span>}
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60"><Package className="w-3.5 h-3.5" />{product.model || '—'}</span>
            </div>
          </div>

          <Card>
            <CardHeader><CardTitle>{messages.product.description}</CardTitle></CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{product.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{messages.product.specs}</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="border-l-2 border-primary/40 pl-3 hover:border-primary transition-colors">
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">{key.replace(/_/g, ' ')}</div>
                    <div className="font-medium mt-0.5">{String(val)}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {tags.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Tag className="w-4 h-4" /> Tags</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <Card className="sticky top-20">
            <CardContent className="p-6">
              <div className="text-4xl font-bold gradient-text mb-1">
                {formatPrice(product.price, product.currency)}
              </div>
              {product.brand_name && (
                <div className="text-sm text-muted-foreground mb-5">by {product.brand_name}</div>
              )}
              <Link href={`${prefix} className="w-full gap-2 glow inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/products/${product.slug}?action=rfq`}>
                  <MessageSquare className="w-4 h-4" />
                  {messages.product.request_quote}
                </Link>
              <div className="text-xs text-muted-foreground mt-4 text-center">
                {product.rfq_count || 0} {messages.product.inquiry_count} · {product.view_count || 0} {messages.product.view_count}
              </div>
            </CardContent>
          </Card>

          {related.length > 0 && (
            <Card>
              <CardHeader><CardTitle>{t.product.related_projects || 'Related'}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {related.map((r) => (
                    <Link key={r.id} href={`${prefix}/products/${r.slug}`} className="block p-2 rounded hover:bg-muted">
                      <div className="text-sm font-medium line-clamp-1">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{formatPrice(r.price, r.currency)}</div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {relatedQ.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> {messages.product.related_qa}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {relatedQ.map((q) => (
                    <Link key={q.id} href={`${prefix}/qa/${q.id}`} className="block p-2 rounded hover:bg-muted">
                      <div className="text-sm line-clamp-2">{q.title}</div>
                      <div className="text-xs text-muted-foreground">{q.answer_count} answers</div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {relatedWiki.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> {messages.product.related_wiki}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {relatedWiki.map((w) => (
                    <Link key={w.id} href={`${prefix}/wiki/${w.slug}`} className="block p-2 rounded hover:bg-muted">
                      <div className="text-sm font-medium line-clamp-1">{w.title}</div>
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
