import Link from 'next/link';
import { ArrowRight, MessageSquare, BookOpen, ShoppingCart, Code2, Users, Sparkles, TrendingUp } from 'lucide-react';
import { query, queryOne } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice, formatNumber, timeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  // Fetch featured data via raw SQL
  const featuredProducts = query<any>(`
    SELECT p.*, b.name as brand_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    WHERE p.status = 'active'
    ORDER BY p.view_count DESC
    LIMIT 6
  `);

  const hotQuestions = query<any>(`
    SELECT * FROM questions
    ORDER BY vote_count DESC
    LIMIT 5
  `);

  const trendingProjects = query<any>(`
    SELECT * FROM projects
    WHERE status = 'published'
    ORDER BY stars DESC
    LIMIT 4
  `);

  const popularWiki = query<any>(`
    SELECT * FROM wiki_pages
    ORDER BY view_count DESC
    LIMIT 5
  `);

  const allBrands = query<any>(`
    SELECT * FROM brands
    ORDER BY product_count DESC
    LIMIT 12
  `);

  const recentDiscussions = query<any>(`
    SELECT * FROM discussions
    ORDER BY created_at DESC
    LIMIT 4
  `);

  const productCount = queryOne<any>(`SELECT COUNT(*) as c FROM products`)?.c || 0;
  const brandCount = queryOne<any>(`SELECT COUNT(*) as c FROM brands`)?.c || 0;
  const questionCount = queryOne<any>(`SELECT COUNT(*) as c FROM questions`)?.c || 0;
  const projectCount = queryOne<any>(`SELECT COUNT(*) as c FROM projects`)?.c || 0;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.1),transparent_50%)]" />
        <div className="container relative py-20 md:py-32">
          <div className="max-w-4xl">
            <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5">
              <Sparkles className="w-3 h-3 mr-1" />
              {locale === 'zh' ? '全球首个五位一体机器人平台' : "World's first 5-in-1 robot platform"}
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="gradient-text">{messages.home.hero_title}</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl">
              {messages.home.hero_subtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link href={`${prefix}/products`}>
                  <ShoppingCart className="w-4 h-4" />
                  {messages.home.cta_explore}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link href={`${prefix}/qa`}>
                  <MessageSquare className="w-4 h-4" />
                  {messages.home.cta_ask}
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="gap-2">
                <Link href={`${prefix}/products?action=sell`}>
                  {messages.home.cta_sell}
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12 pt-8 border-t">
              <Stat icon={<ShoppingCart className="w-5 h-5" />} label={messages.home.stats_products} value={formatNumber(productCount)} />
              <Stat icon={<Sparkles className="w-5 h-5" />} label={messages.home.stats_brands} value={formatNumber(brandCount)} />
              <Stat icon={<MessageSquare className="w-5 h-5" />} label={messages.home.stats_questions} value={formatNumber(questionCount)} />
              <Stat icon={<Code2 className="w-5 h-5" />} label={messages.home.stats_projects} value={formatNumber(projectCount)} />
            </div>
          </div>
        </div>
      </section>

      {/* 5 Pillars */}
      <section className="py-16 border-b bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <PillarCard href={`${prefix}/products`} icon={<ShoppingCart className="w-6 h-6" />} title="Marketplace" desc={locale === 'zh' ? '整机+组件+二手' : 'New + used + parts'} color="from-cyan-500 to-blue-500" />
            <PillarCard href={`${prefix}/qa`} icon={<MessageSquare className="w-6 h-6" />} title="Q&A" desc={locale === 'zh' ? '技术问答' : 'Technical Q&A'} color="from-blue-500 to-indigo-500" />
            <PillarCard href={`${prefix}/wiki`} icon={<BookOpen className="w-6 h-6" />} title="Wiki" desc={locale === 'zh' ? '机器人百科' : 'Encyclopedia'} color="from-indigo-500 to-purple-500" />
            <PillarCard href={`${prefix}/projects`} icon={<Code2 className="w-6 h-6" />} title="Projects" desc={locale === 'zh' ? '开源项目' : 'Open-source hub'} color="from-purple-500 to-pink-500" />
            <PillarCard href={`${prefix}/community`} icon={<Users className="w-6 h-6" />} title="Community" desc={locale === 'zh' ? '讨论/招聘' : 'Discussions'} color="from-pink-500 to-red-500" />
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 border-b">
        <div className="container">
          <SectionHeader title={messages.home.featured_products} href={`${prefix}/products`} icon={<ShoppingCart className="w-5 h-5" />} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      {/* Hot Questions + Trending Projects */}
      <section className="py-16 border-b bg-muted/20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <SectionHeader title={messages.home.featured_questions} href={`${prefix}/qa`} icon={<MessageSquare className="w-5 h-5" />} />
              <div className="space-y-3">
                {hotQuestions.map((q) => (
                  <Link key={q.id} href={`${prefix}/qa/${q.id}`} className="block p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                    <h3 className="font-medium line-clamp-2 mb-2">{q.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{q.vote_count} {messages.qa.votes}</span>
                      <span>{q.answer_count} {messages.qa.answers}</span>
                      <span>{q.view_count} {messages.qa.views}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader title={messages.home.featured_projects} href={`${prefix}/projects`} icon={<Code2 className="w-5 h-5" />} />
              <div className="space-y-3">
                {trendingProjects.map((p) => (
                  <Link key={p.id} href={`${prefix}/projects/${p.slug}`} className="block p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium line-clamp-1 mb-1">{p.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{p.tagline}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0">★ {formatNumber(p.stars)}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Wiki + Recent Discussions */}
      <section className="py-16 border-b">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SectionHeader title={messages.home.featured_wiki} href={`${prefix}/wiki`} icon={<BookOpen className="w-5 h-5" />} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {popularWiki.map((w) => (
                  <Link key={w.id} href={`${prefix}/wiki/${w.slug}`} className="block p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                    <h3 className="font-medium mb-1 line-clamp-1">{w.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{w.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader title={locale === 'zh' ? '社区动态' : 'Community Pulse'} href={`${prefix}/community`} icon={<Users className="w-5 h-5" />} />
              <div className="space-y-3">
                {recentDiscussions.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg border bg-card">
                    <h4 className="font-medium text-sm line-clamp-1 mb-1">{d.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{d.body}</p>
                    <div className="text-xs text-muted-foreground mt-2">
                      {timeAgo(d.created_at)} · {d.reply_count} {messages.community.replies}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brands grid */}
      <section className="py-12 border-b bg-muted/30">
        <div className="container">
          <h3 className="text-sm font-semibold text-muted-foreground mb-6 text-center uppercase tracking-wider">
            {locale === 'zh' ? '收录品牌' : 'Featured Brands'}
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {allBrands.map((b) => (
              <span key={b.id} className="text-base font-semibold text-muted-foreground">
                {b.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-muted-foreground mb-1">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl md:text-3xl font-bold">{value}</div>
    </div>
  );
}

function PillarCard({ href, icon, title, desc, color }: { href: string; icon: React.ReactNode; title: string; desc: string; color: string }) {
  return (
    <Link href={href} className="group relative overflow-hidden rounded-xl border bg-card p-5 hover:shadow-lg transition-all hover:-translate-y-0.5">
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} text-white flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{desc}</p>
      <ArrowRight className="absolute top-5 right-5 w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
    </Link>
  );
}

function SectionHeader({ title, href, icon }: { title: string; href: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">{icon}{title}</h2>
      <Link href={href} className="text-sm text-primary hover:underline flex items-center gap-1">
        View all <ArrowRight className="w-3 h-3" />
      </Link>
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
            <div className="text-xs text-muted-foreground">{product.model}</div>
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

function safeJson<T = unknown>(text: string | null | undefined, fallback: T): T {
  if (!text) return fallback;
  try { return JSON.parse(text) as T; } catch { return fallback; }
}
