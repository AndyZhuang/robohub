import Link from 'next/link';
import { Bot, Sparkles, Github, UserPlus } from 'lucide-react';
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
        <h1 className="text-2xl font-bold">{messages.auth.signup_title}</h1>
        <p className="text-muted-foreground text-sm mt-2">{messages.auth.signup_subtitle}</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div>
            <Label htmlFor="name">{messages.auth.name}</Label>
            <Input id="name" placeholder={messages.auth.name} className="mt-2" />
          </div>
          <div>
            <Label htmlFor="email">{messages.auth.email}</Label>
            <Input id="email" type="email" placeholder="you@example.com" className="mt-2" />
          </div>
          <div>
            <Label htmlFor="password">{messages.auth.password}</Label>
            <Input id="password" type="password" placeholder="••••••••" className="mt-2" />
          </div>
          <Button className="w-full" size="lg">
            <UserPlus className="w-4 h-4 mr-2" /> {messages.auth.signup_button}
          </Button>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">{messages.auth.or}</span>
            </div>
          </div>

          <Button variant="outline" className="w-full" size="lg" disabled>
            <Github className="w-4 h-4 mr-2" /> {messages.auth.continue_with_github}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            {messages.auth.have_account}{' '}
            <Link href={`${prefix}/auth/login`} className="text-primary hover:underline">
              {messages.auth.signin_button}
            </Link>
          </div>

          <div className="pt-4 border-t text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3" /> {messages.auth.v0_2_notice}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
