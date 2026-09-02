import { query } from '@/lib/db';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { ProductsClient, type ProductCardData, type CategoryData, type BrandData } from './ProductsClient';

export const dynamic = 'force-static';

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

  return (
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
  );
}
