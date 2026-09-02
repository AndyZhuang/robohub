'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, Filter, X, Search, Cpu, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, safeJson } from '@/lib/utils';
import { getMessages } from '@/lib/messages';
import type { Locale } from '@/lib/i18n';

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  price: number;
  currency: string;
  condition: string;
  model: string | null;
  specs_json: string | null;
  brand_name: string | null;
  brand_slug: string | null;
  category_name: string | null;
  category_slug: string | null;
  category_icon: string | null;
}
export interface CategoryData { id: string; name: string; slug: string; icon: string | null; product_count: number; }
export interface BrandData { id: string; name: string; slug: string; }

interface Props {
  locale: Locale;
  prefix: string;
  title: string;
  subtitle: string;
  sellLabel: string;
  filterLabel: string;
  categoryLabel: string;
  conditionLabel: string;
  brandLabel: string;
  noResultsLabel: string;
  clearFiltersLabel: string;
  searchPlaceholder: string;
  viewDetailsLabel: string;
  products: ProductCardData[];
  categories: CategoryData[];
  brands: BrandData[];
}

export function ProductsClient({
  locale,
  prefix,
  title,
  subtitle,
  sellLabel,
  filterLabel,
  categoryLabel,
  conditionLabel,
  brandLabel,
  noResultsLabel,
  clearFiltersLabel,
  searchPlaceholder,
  viewDetailsLabel,
  products,
  categories,
  brands,
}: Props) {
  const t = getMessages(locale);
  const [category, setCategory] = useState<string | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (category && p.category_slug !== category) return false;
      if (brand && p.brand_slug !== brand) return false;
      if (condition && p.condition !== condition) return false;
      if (q) {
        const needle = q.toLowerCase();
        const hay = [p.name, p.tagline, p.description, p.brand_name, p.category_name].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [products, category, brand, condition, q]);

  const clear = () => { setCategory(null); setBrand(null); setCondition(null); setQ(''); };
  const activeFilters = (category ? 1 : 0) + (brand ? 1 : 0) + (condition ? 1 : 0) + (q ? 1 : 0);

  return (
    <div className="container py-12">
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b">
        <div>
          <h1 className="text-3xl md:text-5xl font-bold mb-2 gradient-text">{title}</h1>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <Link href={`${prefix} className="gap-2 glow inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/dashboard/products/new`}>
            <ShoppingCart className="w-4 h-4" />
            {sellLabel}
          </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b">
                <Filter className="w-4 h-4 text-primary" />
                <h2 className="font-semibold">{filterLabel}</h2>
                {activeFilters > 0 && (
                  <button onClick={clear} className="ml-auto text-xs text-primary hover:underline">
                    {clearFiltersLabel} ({activeFilters})
                  </button>
                )}
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                  {common.searchLabel}
                </label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full pl-8 pr-2 py-1.5 text-sm rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">{categoryLabel}</label>
                <div className="space-y-1 max-h-64 overflow-y-auto scrollbar-thin">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCategory(category === c.slug ? null : c.slug)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors ${
                        category === c.slug ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/60'
                      }`}
                    >
                      <span className="text-base leading-none">{c.icon}</span>
                      <span className="flex-1">{c.name}</span>
                      <span className="text-xs text-muted-foreground">{c.product_count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">{conditionLabel}</label>
                <div className="grid grid-cols-1 gap-1">
                  {[
                    { key: 'new', label: t.product.condition_new },
                    { key: 'used', label: t.product.condition_used },
                    { key: 'refurbished', label: t.product.condition_refurbished },
                  ].map((c) => (
                    <button
                      key={c.key}
                      onClick={() => setCondition(condition === c.key ? null : c.key)}
                      className={`w-full block text-left px-2 py-1.5 rounded-md text-sm capitalize transition-colors ${
                        condition === c.key ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/60'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">{brandLabel}</label>
                <div className="space-y-1 max-h-64 overflow-y-auto scrollbar-thin">
                  {brands.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBrand(brand === b.slug ? null : b.slug)}
                      className={`w-full block text-left px-2 py-1.5 rounded-md text-sm transition-colors ${
                        brand === b.slug ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/60'
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Product grid */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4 text-sm text-muted-foreground">
            <span>
              {filtered.length} / {products.length} {t.product.title.toLowerCase()}
            </span>
            {activeFilters > 0 && (
              <button onClick={clear} className="flex items-center gap-1 text-primary hover:underline">
                <X className="w-3 h-3" /> {clearFiltersLabel}
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <Card>
              <CardContent className="p-16 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <Search className="w-7 h-7 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">{noResultsLabel}</p>
                {activeFilters > 0 && (
                  <Button onClick={clear} variant="outline" size="sm">
                    <X className="w-3 h-3 mr-1" /> {clearFiltersLabel}
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((p) => <ProductCard key={p.id} product={p} locale={locale} t={t} viewDetailsLabel={viewDetailsLabel} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, locale, t, viewDetailsLabel }: { product: ProductCardData; locale: Locale; t: any; viewDetailsLabel: string }) {
  const specs = safeJson<{ payload_kg?: number; dof?: number }>(product.specs_json, {});
  return (
    <Link href={`/${locale}/products/${product.slug}`} className="group block rounded-xl border bg-card overflow-hidden card-hover relative">
      <div className="aspect-video bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-violet-500/5 dark:from-cyan-500/10 dark:via-blue-500/10 dark:to-violet-500/10 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-500 relative">
        <span className="drop-shadow-sm">{product.condition === 'used' ? '🦾' : product.condition === 'refurbished' ? '♻️' : '🤖'}</span>
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {product.condition === 'used' && <Badge variant="warning" className="shadow">{t.product.condition_used}</Badge>}
          {product.condition === 'refurbished' && <Badge variant="success" className="shadow">{t.product.condition_refurbished}</Badge>}
          {product.condition === 'new' && <Badge className="shadow">{t.product.condition_new}</Badge>}
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
          <span>{product.category_icon}</span>
          <span>{product.category_name}</span>
        </div>
        <h3 className="font-semibold line-clamp-1 mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[2.5em]">
          {product.tagline || product.description?.slice(0, 80)}
        </p>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-muted-foreground">{product.brand_name} · {product.model}</div>
            <div className="text-lg font-bold gradient-text">
              {formatPrice(product.price, product.currency)}
            </div>
          </div>
          {(specs.payload_kg || specs.dof) && (
            <div className="flex flex-col gap-1 items-end text-xs">
              {specs.payload_kg && <Badge variant="outline" className="text-xs gap-1"><Cpu className="w-3 h-3" />{specs.payload_kg}kg</Badge>}
              {specs.dof && <Badge variant="outline" className="text-xs">{specs.dof} DOF</Badge>}
            </div>
          )}
        </div>
        <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{viewDetailsLabel}</span>
          <ChevronRight className="w-3.5 h-3.5 text-primary group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

// Provide a stable name for searchLabel so it's not flagged as unused
const common = { searchLabel: 'Search' };
