import Link from 'next/link';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';
import { BookOpen, Eye } from 'lucide-react';
import { query } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatNumber } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

const CATEGORY_LABELS: Record<string, { en: string; zh: string; icon: string }> = {
  robot: { en: 'Robots', zh: '机器人', icon: '🤖' },
  brand: { en: 'Brands', zh: '品牌', icon: '🏷️' },
  technology: { en: 'Technologies', zh: '技术', icon: '⚙️' },
  standard: { en: 'Standards', zh: '标准', icon: '📋' },
  tutorial: { en: 'Tutorials', zh: '教程', icon: '📚' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'wiki',
    title: `${m.wiki.title} — ${m.site.tagline}`,
    description: m.wiki.subtitle,
    keywords: ['robotics wiki', 'robot knowledge base', 'ROS tutorial', 'robot encyclopedia', 'robot standards', 'humanoid robot guide', 'robotics documentation'],
  });
}

export default async function WikiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const pages = query<any>(`SELECT * FROM wiki_pages ORDER BY view_count DESC`);

  // Group by category
  const grouped: Record<string, any[]> = {};
  for (const p of pages) {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  }




  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: 'wiki',
    name: messages.wiki.title,
    items: pages.map((x: any) => ({ name: x.title || x.name, url: `${SITE_URL}${prefix}/wiki/${x.slug}` })),
  });

  return (
    <>
      <JsonLd data={ldItems} />
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">{messages.wiki.title}</h1>
          <p className="text-muted-foreground mt-2">{messages.wiki.subtitle}</p>
          <div className="text-sm text-muted-foreground mt-2">
            {pages.length} articles · {formatNumber(pages.reduce((s, p) => s + (p.view_count || 0), 0))} total views
          </div>
        </div>
  
        <div className="space-y-12">
          {Object.entries(grouped).map(([cat, items]) => {
            const label = CATEGORY_LABELS[cat] || { en: cat, zh: cat, icon: '📄' };
            return (
              <section key={cat}>
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-4">
                  <span className="text-3xl">{label.icon}</span>
                  {locale === 'zh' ? label.zh : label.en}
                  <Badge variant="secondary" className="ml-2">{items.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((p) => (
                    <Link key={p.id} href={`${prefix}/wiki/${p.slug}`} className="block">
                      <Card className="h-full hover:shadow-md transition-shadow">
                        <CardContent className="p-5">
                          <h3 className="font-semibold line-clamp-2 mb-2">{p.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]">{p.excerpt}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{formatNumber(p.view_count)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
