import Link from 'next/link';
import { ShoppingCart, Filter } from 'lucide-react';
import { query } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice, safeJson } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; brand?: string; condition?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { category, brand, condition, q } = await searchParams;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  // Build WHERE
  const wheres: string[] = ["p.status = 'active'"];
  const queryParams: any[] = [];
  if (category) { wheres.push('p.category_id = ?'); queryParams.push(category); }
  if (condition) { wheres.push('p.condition = ?'); queryParams.push(condition); }
  if (q) { wheres.push('(p.name LIKE ? OR p.tagline LIKE ? OR p.description LIKE ?)'); queryParams.push(`%${q}%`, `%${q}%`, `%${q}%`); }

  let sql = `SELECT p.*, b.name as brand_name, c.name as category_name, c.icon as category_icon
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE ${wheres.join(' AND ')}`;
  if (brand) {
    sql += ` AND b.slug = ?`;
    queryParams.push(brand);
  }
  sql += ` ORDER BY p.view_count DESC LIMIT 60`;

  const products = query<any>(sql, queryParams);
  const categories = query<any>('SELECT * FROM categories ORDER BY name');
  const brands = query<any>('SELECT * FROM brands ORDER BY name');

  return (
    <div className="container py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">{messages.product.title}</h1>
          <p className="text-muted-foreground mt-2">{products.length} robots and components</p>
        </div>
        <Button asChild>
          <Link href={`${prefix}/dashboard/products/new`}>
            <ShoppingCart className="w-4 h-4 mr-2" />
            {messages.nav.sell}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters */}
        <aside className="lg:col-span-1">
          <Card>
            <CardContent className="p-6">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" /> {messages.product.filters}
              </h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium mb-2">{messages.product.category}</h3>
                  <div className="space-y-1">
                    {categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`${prefix}/products?category=${c.slug}`}
                        className={`flex items-center gap-2 px-2 py-1 rounded text-sm hover:bg-muted ${category === c.slug ? 'bg-primary/10 text-primary font-medium' : ''}`}
                      >
                        <span>{c.icon}</span>
                        <span>{c.name}</span>
                        <span className="text-xs text-muted-foreground ml-auto">{c.product_count}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-2">{messages.product.condition}</h3>
                  <div className="space-y-1">
                    {['new', 'used', 'refurbished'].map((c) => (
                      <Link
                        key={c}
                        href={`${prefix}/products?condition=${c}`}
                        className={`block px-2 py-1 rounded text-sm hover:bg-muted ${condition === c ? 'bg-primary/10 text-primary font-medium' : ''}`}
                      >
                        {c}
                      </Link>
                    ))}
                    {condition && (
                      <Link href={`${prefix}/products`} className="block text-xs text-muted-foreground hover:text-foreground">
                        Clear filter
                      </Link>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-2">{messages.product.brand}</h3>
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {brands.map((b) => (
                      <Link
                        key={b.id}
                        href={`${prefix}/products?brand=${b.slug}`}
                        className={`block px-2 py-1 rounded text-sm hover:bg-muted ${brand === b.slug ? 'bg-primary/10 text-primary font-medium' : ''}`}
                      >
                        {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Product grid */}
        <div className="lg:col-span-3">
          {products.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p>No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, locale }: { product: any; locale: Locale }) {
  const specs = safeJson<{ payload_kg?: number }>(product.specs_json, {});
  return (
    <Link href={`/${locale}/products/${product.slug}`} className="block rounded-lg border bg-card overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5">
      <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-5xl">
        {product.condition === 'used' ? '🦾' : product.condition === 'refurbished' ? '♻️' : '🤖'}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold line-clamp-1">{product.name}</h3>
          {product.condition === 'used' && <Badge variant="warning">Used</Badge>}
          {product.condition === 'refurbished' && <Badge variant="success">Refurb</Badge>}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]">
          {product.tagline || product.description?.slice(0, 80)}
        </p>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-muted-foreground">{product.brand_name} · {product.model}</div>
            <div className="text-lg font-bold text-primary">
              {formatPrice(product.price, product.currency)}
            </div>
          </div>
          {specs.payload_kg && <Badge variant="outline" className="text-xs">{specs.payload_kg}kg</Badge>}
        </div>
      </div>
    </Link>
  );
}
