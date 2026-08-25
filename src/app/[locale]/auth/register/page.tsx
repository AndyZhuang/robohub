import Link from 'next/link';
import { Bot } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function RegisterPage({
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
        <h1 className="text-2xl font-bold">{messages.nav.signup}</h1>
        <p className="text-muted-foreground text-sm mt-2">
          {locale === 'zh' ? '加入全球机器人社区' : 'Join the global robotics community'}
        </p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Your name" className="mt-2" />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" className="mt-2" />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="At least 6 characters" className="mt-2" />
          </div>
          <Button className="w-full" size="lg">
            {messages.nav.signup}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            {locale === 'zh' ? '已有账号？' : 'Already have an account?'}{' '}
            <Link href={`${prefix}/auth/login`} className="text-primary hover:underline">
              {messages.nav.signin}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
