import Link from 'next/link';
import { Bot, Mail } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  return (
    <div className="container py-16 max-w-md">
      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white mx-auto mb-4">
          <Bot className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold">{messages.nav.signin}</h1>
        <p className="text-muted-foreground text-sm mt-2">
          {locale === 'zh' ? '登录后可以提问、回答、发布项目' : 'Sign in to ask, answer, and post projects'}
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" className="mt-2" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" className="mt-2" />
          </div>
          <Button className="w-full" size="lg">
            <Mail className="w-4 h-4 mr-2" /> {messages.nav.signin}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            {locale === 'zh' ? '还没有账号？' : "Don't have an account?"}{' '}
            <Link href={`${prefix}/auth/register`} className="text-primary hover:underline">
              {messages.nav.signup}
            </Link>
          </div>

          <div className="pt-4 border-t text-xs text-muted-foreground text-center">
            {locale === 'zh' ? 'Auth 在 MVP 阶段暂未启用，可直接浏览所有内容。' : 'Auth is not enabled in MVP. You can browse all content without signing in.'}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
