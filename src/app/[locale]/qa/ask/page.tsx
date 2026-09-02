import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function AskQuestionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;
  const linkBtnCls = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2';
  const linkBtnPrimary = `${linkBtnCls} bg-primary text-primary-foreground hover:bg-primary/90`;
  const linkBtnOutline = `${linkBtnCls} border border-input bg-background hover:bg-accent hover:text-accent-foreground`;

  return (
    <div className="container py-8 max-w-3xl">
      <Link href={`${prefix}/qa`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.qa.title}
      </Link>

      <h1 className="text-2xl md:text-3xl font-bold mb-2">{messages.qa.ask}</h1>
      <p className="text-muted-foreground mb-6">
        {locale === 'zh'
          ? '描述问题尽量具体 — 你尝试过什么、期望什么、实际发生了什么。包含代码、错误日志、配置。'
          : 'Be specific: what you tried, what you expected, what happened. Include code, error logs, configuration.'}
      </p>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="title">{messages.qa.ask_title}</Label>
            <Input id="title" placeholder={messages.qa.ask_title_placeholder} className="mt-2" />
          </div>
          <div>
            <Label htmlFor="body">{messages.qa.ask_body}</Label>
            <Textarea id="body" rows={12} placeholder={messages.qa.ask_body_placeholder} className="mt-2 font-mono text-sm" />
          </div>
          <div>
            <Label htmlFor="tags">{messages.qa.ask_tags}</Label>
            <Input id="tags" placeholder="ros2, humanoid, unitree" className="mt-2" />
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              {locale === 'zh' ? '需要先登录才能提问' : 'Sign in to post your question'}
            </p>
            <div className="flex gap-2">
              <Link href={`${prefix}/qa`} className={linkBtnOutline}>
                {messages.common.cancel}
              </Link>
              <Link href={`${prefix}/auth/login`} className={linkBtnPrimary}>
                {messages.nav.signin}
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
