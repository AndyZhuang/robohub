import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, MessageSquare, BookOpen, ShoppingCart, Code2, Users, Sparkles, TrendingUp, Cpu, Wrench, Heart } from 'lucide-react';
import { query, queryOne } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatPrice, formatNumber, timeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';

export const dynamic = 'force-static';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: '',
    title: m.home.hero_title,
    description: m.home.hero_subtitle,
    keywords: ['robotics platform', 'robot marketplace', 'robot Q&A', 'robotics wiki', 'open source robots', 'buy robot online'],
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const t = messages;
  const prefix = `/${locale}`;
  const safeLocale = locale as Locale;

  const featuredProducts = query<any>(`
    SELECT p.*, b.name as brand_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    WHERE p.status = 'active'
    ORDER BY p.view_count DESC
    LIMIT 6
  `);
  const hotQuestions = query<any>(`SELECT * FROM questions ORDER BY vote_count DESC LIMIT 5`);
  const trendingProjects = query<any>(`SELECT * FROM projects WHERE status = 'published' ORDER BY stars DESC LIMIT 4`);
  const popularWiki = query<any>(`SELECT * FROM wiki_pages ORDER BY view_count DESC LIMIT 5`);
  const allBrands = query<any>(`SELECT * FROM brands ORDER BY product_count DESC LIMIT 12`);
  const recentDiscussions = query<any>(`SELECT * FROM discussions ORDER BY created_at DESC LIMIT 4`);

  const productCount = queryOne<any>(`SELECT COUNT(*) as c FROM products`)?.c || 0;
  const brandCount = queryOne<any>(`SELECT COUNT(*) as c FROM brands`)?.c || 0;
  const questionCount = queryOne<any>(`SELECT COUNT(*) as c FROM questions`)?.c || 0;
  const projectCount = queryOne<any>(`SELECT COUNT(*) as c FROM projects`)?.c || 0;

  const itemList = itemListSchema({
    locale: safeLocale,
    path: '',
    name: t.home.featured_products,
    items: featuredProducts.map((p) => ({ name: p.name, url: `${SITE_URL}${prefix}/products/${p.slug}` })),
  });

  return (
    <div className="flex flex-col">
      <JsonLd data={itemList} />

      {/* HERO */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 hero-grid" />
        <div className="absolute inset-0 hero-glow" />
        <div className="container relative py-20 md:py-28 lg:py-32">
          <div className="max-w-4xl">
            <Badge variant="outline" className="mb-6 border-primary/30 bg-primary/5 px-3 py-1 text-sm">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
              {messages.home.hero_badge}
            </Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
              <span className="gradient-text">{messages.home.hero_title}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
              {messages.home.hero_subtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2 glow shadow-lg">
                <Link href={`${prefix}/products`}>
                  <ShoppingCart className="w-4 h-4" />
                  {messages.home.hero_cta_explore}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2 glass">
                <Link href={`${prefix}/ai`}>
                  <Sparkles className="w-4 h-4 text-violet-500" />
                  {messages.home.hero_cta_ai}
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="gap-2">
                <Link href={`${prefix}/dashboard/products/new`}>
                  <Wrench className="w-4 h-4" />
                  {messages.home.hero_cta_sell}
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-14 pt-10 border-t border-border/50">
              <Stat icon={<ShoppingCart className="w-5 h-5" />} label={messages.home.stats_products} value={formatNumber(productCount)} accent="text-cyan-500" />
              <Stat icon={<Sparkles className="w-5 h-5" />} label={messages.home.stats_brands} value={formatNumber(brandCount)} accent="text-blue-500" />
              <Stat icon={<MessageSquare className="w-5 h-5" />} label={messages.home.stats_questions} value={formatNumber(questionCount)} accent="text-indigo-500" />
              <Stat icon={<Code2 className="w-5 h-5" />} label={messages.home.stats_projects} value={formatNumber(projectCount)} accent="text-pink-500" />
            </div>
          </div>
        </div>
      </section>

      {/* 5 PILLARS */}
      <section className="py-16 border-b bg-muted/20">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">{messages.home.five_pillars}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{messages.home.five_pillars_sub}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <PillarCard href={`${prefix}/products`} icon={<ShoppingCart className="w-6 h-6" />} title={messages.nav.products} desc={t.home.pillar_marketplace} colorClass="acc-marketplace" />
            <PillarCard href={`${prefix}/qa`} icon={<MessageSquare className="w-6 h-6" />} title={messages.nav.qa} desc={t.home.pillar_qa} colorClass="acc-qa" />
            <PillarCard href={`${prefix}/wiki`} icon={<BookOpen className="w-6 h-6" />} title={messages.nav.wiki} desc={t.home.pillar_wiki} colorClass="acc-wiki" />
            <PillarCard href={`${prefix}/projects`} icon={<Code2 className="w-6 h-6" />} title={messages.nav.projects} desc={t.home.pillar_projects} colorClass="acc-projects" />
            <PillarCard href={`${prefix}/community`} icon={<Users className="w-6 h-6" />} title={messages.nav.community} desc={t.home.pillar_community} colorClass="acc-community" />
            <PillarCard href={`${prefix}/ai`} icon={<Sparkles className="w-6 h-6" />} title={messages.nav.ai} desc={t.home.pillar_ai} colorClass="acc-ai" />
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-16 border-b">
        <div className="container">
          <SectionHeader title={messages.home.featured_products} href={`${prefix}/products`} icon={<ShoppingCart className="w-5 h-5" />} viewAll={t.common.view_all} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((p) => <HomeProductCard key={p.id} product={p} locale={locale} t={t} />)}
          </div>
        </div>
      </section>

      {/* HOT QUESTIONS + TRENDING PROJECTS */}
      <section className="py-16 border-b bg-muted/20">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <SectionHeader title={messages.home.featured_questions} href={`${prefix}/qa`} icon={<MessageSquare className="w-5 h-5" />} viewAll={t.common.view_all} />
              <div className="space-y-3">
                {hotQuestions.map((q) => (
                  <Link key={q.id} href={`${prefix}/qa/${q.id}`} className="group block p-4 rounded-xl border bg-card card-hover">
                    <h3 className="font-medium line-clamp-2 mb-2 group-hover:text-primary transition-colors">{q.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><TrendingUp className="w-3 h-3" />{q.vote_count} {messages.qa.votes}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{q.answer_count} {messages.qa.answers}</span>
                      <span>{formatNumber(q.view_count)} {messages.qa.views}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader title={messages.home.featured_projects} href={`${prefix}/projects`} icon={<Code2 className="w-5 h-5" />} viewAll={t.common.view_all} />
              <div className="space-y-3">
                {trendingProjects.map((p) => (
                  <Link key={p.id} href={`${prefix}/projects/${p.slug}`} className="group block p-4 rounded-xl border bg-card card-hover">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium line-clamp-1 mb-1 group-hover:text-primary transition-colors">{p.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{p.tagline}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 gap-1"><Heart className="w-3 h-3" /> {formatNumber(p.stars)}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WIKI + DISCUSSIONS */}
      <section className="py-16 border-b">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SectionHeader title={messages.home.featured_wiki} href={`${prefix}/wiki`} icon={<BookOpen className="w-5 h-5" />} viewAll={t.common.view_all} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {popularWiki.map((w) => (
                  <Link key={w.id} href={`${prefix}/wiki/${w.slug}`} className="group p-5 rounded-xl border bg-card card-hover">
                    <div className="flex items-start gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-purple-500 mt-1 shrink-0" />
                      <h3 className="font-medium line-clamp-1 group-hover:text-primary transition-colors">{w.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 ml-6">{w.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader title={messages.nav.community} href={`${prefix}/community`} icon={<Users className="w-5 h-5" />} viewAll={t.common.view_all} />
              <div className="space-y-3">
                {recentDiscussions.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg border bg-card">
                    <h4 className="font-medium text-sm line-clamp-1 mb-1">{d.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{d.body}</p>
                    <div className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                      <span>{timeAgo(d.created_at)}</span>
                      <span>·</span>
                      <span>{d.reply_count} {messages.community.replies}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRANDS */}
      <section className="py-12 border-b bg-muted/20">
        <div className="container">
          <h3 className="text-xs font-semibold text-muted-foreground mb-6 text-center uppercase tracking-[0.2em]">
            {allBrands.length} {t.home.stats_brands}
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {allBrands.map((b) => (
              <span key={b.id} className="text-base font-semibold text-muted-foreground/80 hover:text-foreground transition-colors">
                {b.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent: string }) {
  return (
    <div>
      <div className={`flex items-center gap-2 ${accent} mb-1`}>
        {icon}
        <span className="text-xs uppercase tracking-wider font-medium">{label}</span>
      </div>
      <div className="text-2xl md:text-3xl font-bold">{value}</div>
    </div>
  );
}

function PillarCard({ href, icon, title, desc, colorClass }: { href: string; icon: React.ReactNode; title: string; desc: string; colorClass: string }) {
  return (
    <Link href={href} className="group relative overflow-hidden rounded-xl border bg-card p-5 card-hover">
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClass} opacity-0 group-hover:opacity-5 transition-opacity`} />
      <div className="relative">
        <div className={`w-11 h-11 rounded-lg bg-gradient-to-br ${colorClass} text-white flex items-center justify-center mb-3 shadow-md`}>
          {icon}
        </div>
        <h3 className="font-semibold mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{desc}</p>
        <ArrowRight className="absolute top-5 right-5 w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

function SectionHeader({ title, href, icon, viewAll }: { title: string; href: string; icon: React.ReactNode; viewAll: string }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      <Link href={href} className="text-sm text-primary hover:underline flex items-center gap-1 group">
        {viewAll}
        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}

function HomeProductCard({ product, locale, t }: { product: any; locale: Locale; t: any }) {
  const specs = safeJson<{ payload_kg?: number }>(product.specs_json, {});
  return (
    <Link href={`/${locale}/products/${product.slug}`} className="group block rounded-xl border bg-card overflow-hidden card-hover">
      <div className="aspect-video bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-violet-500/5 dark:from-cyan-500/10 dark:via-blue-500/10 dark:to-violet-500/10 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-500">
        {product.condition === 'used' ? '🦾' : product.condition === 'refurbished' ? '♻️' : '🤖'}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">{product.name}</h3>
          {product.condition === 'used' && <Badge variant="warning">{t.product.condition_used}</Badge>}
          {product.condition === 'refurbished' && <Badge variant="success">{t.product.condition_refurbished}</Badge>}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]">
          {product.tagline || product.description?.slice(0, 80)}
        </p>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-muted-foreground">{product.brand_name} · {product.model}</div>
            <div className="text-lg font-bold gradient-text">
              {formatPrice(product.price, product.currency)}
            </div>
          </div>
          {specs.payload_kg && <Badge variant="outline" className="text-xs gap-1"><Cpu className="w-3 h-3" />{specs.payload_kg}kg</Badge>}
        </div>
      </div>
    </Link>
  );
}

function safeJson<T = unknown>(text: string | null | undefined, fallback: T): T {
  if (!text) return fallback;
  try { return JSON.parse(text) as T; } catch { return fallback; }
}
