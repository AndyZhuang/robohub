import { query } from '@/lib/db';
import type { Metadata } from 'next';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { ProductsClient, type ProductCardData, type CategoryData, type BrandData } from './ProductsClient';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';

export const dynamic = 'force-static';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'products',
    title: `${m.product.title} — ${m.site.tagline}`,
    description: m.product.subtitle,
    keywords: ['robot marketplace', 'buy robot arm', 'humanoid robot for sale', 'industrial robot price', 'cobot price', 'used robot', 'robot parts', 'robot components', 'robot dealer'],
  });
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const rawProducts = query<ProductCardData>(
    `SELECT p.id, p.slug, p.name, p.tagline, p.description, p.price, p.currency, p.condition, p.model, p.specs_json,
            b.name as brand_name, b.slug as brand_slug,
            c.name as category_name, c.slug as category_slug, c.icon as category_icon
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.status = 'active'
     ORDER BY p.view_count DESC LIMIT 60`
  );
  const products: ProductCardData[] = JSON.parse(JSON.stringify(rawProducts));
  const rawCategories = query<CategoryData>(
    `SELECT id, name, slug, icon, (SELECT COUNT(*) FROM products WHERE products.category_id = categories.id AND products.status = 'active') AS product_count
     FROM categories ORDER BY name`
  );
  const categories: CategoryData[] = JSON.parse(JSON.stringify(rawCategories));
  const rawBrands = query<BrandData>(`SELECT id, name, slug FROM brands ORDER BY name`);
  const brands: BrandData[] = JSON.parse(JSON.stringify(rawBrands));

  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: 'products',
    name: messages.product.title,
    items: products.map((p) => ({ name: p.name, url: `${SITE_URL}${prefix}/products/${p.slug}` })),
  });

  return (
    <>
      <JsonLd data={ldItems} />
      <ProductsClient
        locale={locale as Locale}
        prefix={prefix}
        title={messages.product.title}
        subtitle={messages.product.subtitle}
        sellLabel={messages.nav.sell}
        filterLabel={messages.product.filters}
        categoryLabel={messages.product.category}
        conditionLabel={messages.product.condition}
        brandLabel={messages.product.brand}
        noResultsLabel={messages.product.no_results}
        clearFiltersLabel={messages.product.clear_filters}
        searchPlaceholder={messages.product.search_placeholder}
        viewDetailsLabel={messages.product.view_details}
        products={products}
        categories={categories}
        brands={brands}
      />
    </>
  );
}
