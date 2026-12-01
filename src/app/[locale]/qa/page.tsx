import Link from 'next/link';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';
import { MessageSquare, TrendingUp, Eye, CheckCircle } from 'lucide-react';
import { query } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { timeAgo, parseTags } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'qa',
    title: `${m.qa.title} — ${m.site.tagline}`,
    description: m.qa.subtitle,
    keywords: ['robotics forum', 'robot questions answers', 'ROS2 help', 'robot troubleshooting', 'humanoid robot help', 'robot programming question'],
  });
}

export default async function QAPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const questions = query<any>(`SELECT * FROM questions ORDER BY vote_count DESC LIMIT 50`);
  const tags = query<any>(`SELECT name, question_count FROM tags ORDER BY question_count DESC LIMIT 30`);




  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: 'qa',
    name: messages.qa.title,
    items: questions.map((x: any) => ({ name: x.title || x.name, url: `${SITE_URL}${prefix}/qa/${x.id}` })),
  });

  return (
    <>
      <JsonLd data={ldItems} />
      <div className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{messages.qa.title}</h1>
            <p className="text-muted-foreground mt-2">{questions.length} questions · Technical Q&A for the robotics community</p>
          </div>
          <Link className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2" href={`${prefix}/qa/ask`}>{messages.qa.ask}</Link>
        </div>
  
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-3">
            {questions.map((q) => {
              const qTags = parseTags(q.tags);
              return (
                <Link key={q.id} href={`${prefix}/qa/${q.id}`} className="block p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="text-center min-w-[60px]">
                      <div className="text-2xl font-bold text-primary">{q.vote_count}</div>
                      <div className="text-xs text-muted-foreground">votes</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold line-clamp-2 mb-1">{q.title}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500" />{q.answer_count} {messages.qa.answers}</span>
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{q.view_count} {messages.qa.views}</span>
                        <span>{timeAgo(q.created_at)}</span>
                        {q.accepted_answer_id && <Badge variant="success" className="text-xs">✓ Accepted</Badge>}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {qTags.slice(0, 5).map((t) => (
                          <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
  
          <aside>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3">Top Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <Link key={t.name} href={`${prefix}/qa?tag=${t.name}`}>
                      <Badge variant="secondary">{t.name} × {t.question_count}</Badge>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}
