import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Package } from 'lucide-react';
import { query, queryOne } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice } from '@/lib/utils';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { breadcrumbSchema, itemListSchema } from '@/lib/schemas';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const rows = query<{ slug: string }>(`SELECT slug FROM categories`);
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
  const c = queryOne<any>(`SELECT name, description FROM categories WHERE slug = ?`, [slug]);
  if (!c) return {};
  const desc = c.description || `Browse all ${c.name.toLowerCase()} available on RoboHub — new, used and refurbished.`;
  return pageMeta({
    locale: locale as Locale,
    path: `categories/${slug}`,
    title: `${c.name} — ${m.product.title} | RoboHub`,
    description: desc.slice(0, 155),
    keywords: [c.name, `${c.name} for sale`, `buy ${c.name.toLowerCase()}`, 'robot marketplace', 'robotics'],
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const category = queryOne<any>(`SELECT * FROM categories WHERE slug = ?`, [slug]);
  if (!category) notFound();

  const products = query<any>(
    `SELECT p.slug, p.name, p.tagline, p.price, p.currency, p.condition, p.model, b.name as brand_name
     FROM products p LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.category_id = ? AND p.status = 'active' ORDER BY p.view_count DESC`,
    [category.id]
  );

  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: `categories/${slug}`,
    name: category.name,
    items: products.map((p) => ({ name: p.name, url: `${SITE_URL}${prefix}/products/${p.slug}` })),
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `categories/${category.slug}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.products, path: 'products' },
    { name: category.name, path: `categories/${category.slug}` },
  ]);

  return (
    <div className="container py-10">
      <JsonLd data={[ldItems, ldCrumbs]} />
      <Link href={`${prefix}/products`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {messages.product.all_products}
      </Link>

      <header className="mb-10 pb-8 border-b">
        <div className="flex items-center gap-4 mb-3">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-3xl shadow-lg">
            {category.icon}
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{category.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <Package className="w-3.5 h-3.5" />
              {products.length} {messages.home.stats_products}
            </div>
          </div>
        </div>
        {category.description && <p className="text-muted-foreground max-w-3xl leading-relaxed">{category.description}</p>}
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((p) => (
          <Link key={p.slug} href={`${prefix}/products/${p.slug}`} className="group block rounded-xl border bg-card p-5 card-hover">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">{p.name}</h3>
              {p.condition === 'used' && <Badge variant="warning">{messages.product.condition_used}</Badge>}
              {p.condition === 'refurbished' && <Badge variant="success">{messages.product.condition_refurbished}</Badge>}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{p.tagline}</p>
            <div className="flex items-end justify-between">
              <div className="text-xs text-muted-foreground">{p.brand_name} · {p.model}</div>
              <div className="text-lg font-bold gradient-text">{formatPrice(p.price, p.currency)}</div>
            </div>
          </Link>
        ))}
        {products.length === 0 && (
          <p className="text-muted-foreground col-span-full py-10 text-center">No listings in this category yet.</p>
        )}
      </div>
    </div>
  );
}
