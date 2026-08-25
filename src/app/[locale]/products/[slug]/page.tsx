import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageSquare, BookOpen, Code2, MapPin, Calendar, Package, Tag } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice, safeJson, parseTags, timeAgo } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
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

  // Related Q&A
  const relatedQ = query<any>(
    `SELECT id, title, vote_count, answer_count FROM questions
     WHERE title LIKE ? OR body LIKE ?
     ORDER BY vote_count DESC LIMIT 3`,
    [`%${product.model || product.name}%`, `%${product.brand_name || ''}%`]
  );

  // Related Wiki
  const relatedWiki = query<any>(
    `SELECT id, title, slug, excerpt FROM wiki_pages
     WHERE title LIKE ? OR body LIKE ?
     ORDER BY view_count DESC LIMIT 3`,
    [`%${product.brand_name || ''}%`, `%${product.category_name || ''}%`]
  );

  return (
    <div className="container py-8">
      <Link href={`${prefix}/products`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.product.all_products}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-lg flex items-center justify-center text-9xl">
            {product.condition === 'used' ? '🦾' : product.condition === 'refurbished' ? '♻️' : '🤖'}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              {product.condition === 'used' && <Badge variant="warning">Used</Badge>}
              {product.condition === 'refurbished' && <Badge variant="success">Refurbished</Badge>}
              {product.condition === 'new' && <Badge variant="default">New</Badge>}
              {product.category_icon && <Badge variant="outline">{product.category_icon} {product.category_name}</Badge>}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">{product.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">{product.tagline}</p>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{product.location || '—'}</span>
              {product.year && <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{product.year}</span>}
              <span className="flex items-center gap-1"><Package className="w-4 h-4" />Model: {product.model || '—'}</span>
            </div>
          </div>

          <Card>
            <CardHeader><CardTitle>{messages.product.description}</CardTitle></CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-line">{product.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>{messages.product.specs}</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(specs).map(([key, val]) => (
                  <div key={key} className="border-l-2 border-primary/30 pl-3">
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">{key.replace(/_/g, ' ')}</div>
                    <div className="font-medium">{String(val)}</div>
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
                  {tags.map((t) => (
                    <Badge key={t} variant="secondary">{t}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary mb-1">
                {formatPrice(product.price, product.currency)}
              </div>
              {product.brand_name && (
                <div className="text-sm text-muted-foreground mb-4">by {product.brand_name}</div>
              )}
              <Button asChild className="w-full" size="lg">
                <Link href={`${prefix}/products/${product.slug}?action=rfq`}>
                  {messages.product.request_quote}
                </Link>
              </Button>
              <div className="text-xs text-muted-foreground mt-4 text-center">
                {product.rfq_count || 0} inquiries · {product.view_count || 0} views
              </div>
            </CardContent>
          </Card>

          {related.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Related</CardTitle></CardHeader>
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
