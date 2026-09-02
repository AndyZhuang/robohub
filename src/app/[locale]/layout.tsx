import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { isLocale, localeHtmlLang, type Locale } from '@/lib/i18n';
import { getMessages } from '@/lib/messages';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return {
    title: { default: m.site.tagline, template: `%s · ${m.site.name}` },
    description: m.site.description,
    openGraph: {
      title: m.site.tagline,
      description: m.site.description,
      siteName: m.site.name,
      locale: locale,
      type: 'website',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const user: any = null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={locale as Locale} messages={messages} user={user} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale as Locale} messages={messages} />
    </div>
  );
}

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'zh' }];
}
