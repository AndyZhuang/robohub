import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Eye, TrendingUp, CheckCircle, ThumbsUp } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { timeAgo, parseTags } from '@/lib/utils';

export const dynamic = 'force-dynamic';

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

  try { run('UPDATE questions SET view_count = view_count + 1 WHERE id = ?', [id]); } catch {}

  const author = queryOne<any>(`SELECT name, image, reputation FROM users WHERE id = ?`, [question.author_id]);
  const answers = query<any>(`SELECT a.*, u.name as author_name, u.reputation as author_rep FROM answers a LEFT JOIN users u ON a.author_id = u.id WHERE a.question_id = ? ORDER BY a.is_accepted DESC, a.vote_count DESC`, [id]);

  const qTags = parseTags(question.tags);

  return (
    <div className="container py-8">
      <Link href={`${prefix}/qa`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.qa.title}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{question.title}</h1>
            <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
              <span>{timeAgo(question.created_at)}</span>
              <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{question.view_count} views</span>
              <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" />{question.vote_count} votes</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {qTags.map((t) => (
                <Badge key={t} variant="secondary">{t}</Badge>
              ))}
            </div>
          </div>

          <Card>
            <CardContent className="p-6 prose max-w-none dark:prose-invert">
              <pre className="whitespace-pre-wrap font-sans bg-transparent p-0 m-0 text-sm leading-relaxed">{question.body}</pre>
            </CardContent>
          </Card>

          <div>
            <h2 className="text-xl font-semibold mb-4">{answers.length} {messages.qa.answers}</h2>
            <div className="space-y-4">
              {answers.map((a) => (
                <Card key={a.id} className={a.is_accepted ? 'border-green-500 border-2' : ''}>
                  <CardContent className="p-6">
                    {a.is_accepted && (
                      <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium mb-3">
                        <CheckCircle className="w-4 h-4" /> {messages.qa.accepted}
                      </div>
                    )}
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{a.body}</pre>
                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{a.author_name || 'Anonymous'}</span> · {timeAgo(a.created_at)}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost">
                          <ThumbsUp className="w-3 h-3 mr-1" /> {a.vote_count}
                        </Button>
                      </div>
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
