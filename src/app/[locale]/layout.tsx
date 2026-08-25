import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { isLocale, defaultLocale, type Locale } from '@/lib/i18n';
import { getMessages } from '@/lib/messages';
import { queryOne } from '@/lib/db';

export const metadata = {
  title: 'RoboHub — The Global Vertical Platform for Robots',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const messages = getMessages(locale);
  // Simple "current user" detection - for MVP, no auth flow yet
  // TODO: integrate NextAuth properly
  const user: any = null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={locale} messages={messages} user={user} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} messages={messages} />
    </div>
  );
}

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'zh' }];
}
