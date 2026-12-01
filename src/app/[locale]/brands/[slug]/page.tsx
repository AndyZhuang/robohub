import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Globe, Package, Building2 } from 'lucide-react';
import { query, queryOne } from '@/lib/db';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice } from '@/lib/utils';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { breadcrumbSchema, itemListSchema } from '@/lib/schemas';

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const rows = query<{ slug: string }>(`SELECT slug FROM brands`);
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
  const b = queryOne<any>(`SELECT name, description, country FROM brands WHERE slug = ?`, [slug]);
  if (!b) return {};
  return pageMeta({
    locale: locale as Locale,
    path: `brands/${slug}`,
    title: `${b.name} robots — ${m.product.title} | RoboHub`,
    description: b.description || `${b.name} robot products on RoboHub`,
    keywords: [`${b.name} robot`, `${b.name} robotics`, `${b.name} robot arm`, `${b.name} cobot`, `${b.name} humanoid`],
  });
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const brand = queryOne<any>(`SELECT * FROM brands WHERE slug = ?`, [slug]);
  if (!brand) notFound();

  const products = query<any>(
    `SELECT p.slug, p.name, p.tagline, p.price, p.currency, p.condition, p.model
     FROM products p WHERE p.brand_id = ? AND p.status = 'active' ORDER BY p.view_count DESC`,
    [brand.id]
  );

  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: `brands/${slug}`,
    name: `${brand.name} robots`,
    items: products.map((p) => ({ name: p.name, url: `${SITE_URL}${prefix}/products/${p.slug}` })),
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `brands/${brand.slug}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.products, path: 'products' },
    { name: brand.name, path: `brands/${brand.slug}` },
  ]);

  return (
    <div className="container py-10">
      <JsonLd data={[ldItems, ldCrumbs]} />
      <Link href={`${prefix}/products`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> {messages.product.all_products}
      </Link>

      <header className="mb-10 pb-8 border-b">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {brand.name[0]}
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{brand.name}</h1>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
              {brand.country && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{brand.country}</span>}
              {brand.founded && <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />Founded {brand.founded}</span>}
              <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" />{products.length} {messages.home.stats_products}</span>
            </div>
          </div>
        </div>
        {brand.description && <p className="text-muted-foreground max-w-3xl leading-relaxed">{brand.description}</p>}
        {brand.website && (
          <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline inline-block mt-2">
            {brand.website} ↗
          </a>
        )}
      </header>

      <h2 className="text-xl font-bold mb-5">{brand.name} {messages.product.title.toLowerCase()}</h2>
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
              <div className="text-xs text-muted-foreground">{p.model}</div>
              <div className="text-lg font-bold gradient-text">{formatPrice(p.price, p.currency)}</div>
            </div>
          </Link>
        ))}
        {products.length === 0 && (
          <p className="text-muted-foreground col-span-full py-10 text-center">No active listings for this brand yet.</p>
        )}
      </div>
    </div>
  );
}
