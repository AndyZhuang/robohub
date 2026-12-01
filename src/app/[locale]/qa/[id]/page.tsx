import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye, TrendingUp, CheckCircle, ThumbsUp } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { timeAgo, parseTags } from '@/lib/utils';
import { pageMeta } from '@/lib/seo';
import { qapageSchema, breadcrumbSchema } from '@/lib/schemas';

export const dynamic = 'force-static';
export async function generateStaticParams() {
  const rows = query<{ id: string }>(`SELECT id FROM questions`);
  return rows.map((r) => ({ id: r.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const q = queryOne<any>(`SELECT title, body, tags FROM questions WHERE id = ?`, [id]);
  if (!q) return {};
  const desc = q.body.replace(/\s+/g, ' ').slice(0, 155);
  return pageMeta({
    locale: locale as Locale,
    path: `qa/${id}`,
    title: q.title,
    description: desc,
    type: 'article',
    keywords: parseTags(q.tags).concat(['robotics Q&A', m.qa.title]),
    publishedTime: q.created_at,
    modifiedTime: q.updated_at,
  });
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const question = queryOne<any>(`SELECT * FROM questions WHERE id = ?`, [id]);
  if (!question) notFound();

  const author = queryOne<any>(`SELECT name, image, reputation FROM users WHERE id = ?`, [question.author_id]);
  const answers = query<any>(`SELECT a.*, u.name as author_name, u.reputation as author_rep FROM answers a LEFT JOIN users u ON a.author_id = u.id WHERE a.question_id = ? ORDER BY a.is_accepted DESC, a.vote_count DESC`, [id]);

  const qTags = parseTags(question.tags);

  const ldQa = qapageSchema({
    locale: locale as Locale,
    id: question.id,
    title: question.title,
    body: question.body,
    dateCreated: question.created_at,
    voteCount: question.vote_count,
    answerCount: question.answer_count,
    tags: qTags,
    answers: answers.map((a: any) => ({
      body: a.body,
      dateCreated: a.created_at,
      voteCount: a.vote_count,
      accepted: !!a.is_accepted,
      author: a.author_name || undefined,
    })),
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `qa/${question.id}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.qa, path: 'qa' },
    { name: question.title, path: `qa/${question.id}` },
  ]);

  return (
    <div className="container py-8">
      <JsonLd data={[ldQa, ldCrumbs]} />
      <Link href={`${prefix}/qa`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.qa.title}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{question.title}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
              <span>{timeAgo(question.created_at)}</span>
              <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{question.view_count} {messages.qa.views}</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{question.vote_count} {messages.qa.votes}</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {qTags.map((t) => (
                <Badge key={t} variant="secondary">{t}</Badge>
              ))}
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              <pre className="whitespace-pre-wrap font-sans bg-transparent p-0 m-0 text-sm leading-relaxed">{question.body}</pre>
            </CardContent>
          </Card>

          <div>
            <h2 className="text-xl font-semibold mb-4">{answers.length} {messages.qa.answers}</h2>
            <div className="space-y-4">
              {answers.map((a: any) => (
                <Card key={a.id} className={a.is_accepted ? 'border-green-500 border-2' : ''}>
                  <CardContent className="p-6">
                    {a.is_accepted ? (
                      <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium mb-3">
                        <CheckCircle className="w-4 h-4" /> {messages.qa.accepted}
                      </div>
                    ) : null}
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{a.body}</pre>
                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{a.author_name || 'Anonymous'}</span> · {timeAgo(a.created_at)}
                      </div>
                      <Button size="sm" variant="ghost">
                        <ThumbsUp className="w-3 h-3 mr-1" /> {a.vote_count}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Asked by</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                  {author?.name?.[0] || '?'}
                </div>
                <div>
                  <div className="font-medium">{author?.name || 'Anonymous'}</div>
                  <div className="text-xs text-muted-foreground">{author?.reputation || 0} reputation</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
