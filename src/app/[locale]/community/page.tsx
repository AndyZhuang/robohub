import Link from 'next/link';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';
import { Users, MessageCircle, TrendingUp, Briefcase, Newspaper, Wrench, Lightbulb } from 'lucide-react';
import { query } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { timeAgo } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

const CAT_LABELS: Record<string, { en: string; zh: string; icon: any }> = {
  general: { en: 'General', zh: '综合', icon: MessageCircle },
  showcase: { en: 'Showcase', zh: '展示', icon: Lightbulb },
  help: { en: 'Help', zh: '求助', icon: Wrench },
  news: { en: 'News', zh: '资讯', icon: Newspaper },
  jobs: { en: 'Jobs', zh: '招聘', icon: Briefcase },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'community',
    title: `${m.community.title} — ${m.site.tagline}`,
    description: m.community.subtitle,
    keywords: ['robotics community', 'robotics jobs', 'robotics discussion', 'robotics help', 'robotics news', 'robotics showcase'],
  });
}

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const discussions = query<any>(`SELECT * FROM discussions ORDER BY created_at DESC LIMIT 50`);

  // Group
  const grouped: Record<string, any[]> = {};
  for (const d of discussions) {
    if (!grouped[d.category]) grouped[d.category] = [];
    grouped[d.category].push(d);
  }




  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: 'community',
    name: messages.community.title,
    items: discussions.map((x: any) => ({ name: x.title || x.name, url: `${SITE_URL}${prefix}/community#${x.id}` })),
  });

  return (
    <>
      <JsonLd data={ldItems} />
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">{messages.community.title}</h1>
          <p className="text-muted-foreground mt-2">{messages.community.subtitle}</p>
        </div>
  
        <div className="space-y-10">
          {Object.entries(grouped).map(([cat, items]) => {
            const label = CAT_LABELS[cat] || { en: cat, zh: cat, icon: MessageCircle };
            const Icon = label.icon;
            return (
              <section key={cat}>
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-4">
                  <Icon className="w-6 h-6" />
                  {locale === 'zh' ? label.zh : label.en}
                  <Badge variant="secondary" className="ml-2">{items.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((d) => (
                    <Card key={d.id} id={d.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-5">
                        <h3 className="font-semibold mb-2">{d.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{d.body}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{timeAgo(d.created_at)}</span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" /> {d.vote_count} votes
                          </span>
                          <span>{d.reply_count} {messages.community.replies}</span>
                        </div>
                      </CardContent>
                    </Card>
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
