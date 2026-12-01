import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { isLocale, localeHtmlLang, type Locale } from '@/lib/i18n';
import { getMessages } from '@/lib/messages';
import { orgSchema, websiteSchema } from '@/lib/schemas';
import { SITE_URL, SITE_NAME } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return {
    title: { default: m.site.tagline, template: `%s · ${m.site.name}` },
    description: m.site.description,
    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: {
        en: `${SITE_URL}/en`,
        'zh-CN': `${SITE_URL}/zh`,
        ja: `${SITE_URL}/ja`,
        ko: `${SITE_URL}/ko`,
        'x-default': `${SITE_URL}/en`,
      },
    },
    openGraph: {
      title: m.site.tagline,
      description: m.site.description,
      siteName: SITE_NAME,
      locale: locale,
      type: 'website',
      url: `${SITE_URL}/${locale}`,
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
  const safeLocale = locale as Locale;

  return (
    <div className="flex min-h-screen flex-col" lang={localeHtmlLang[safeLocale]}>
      <JsonLd data={[orgSchema(safeLocale), websiteSchema(safeLocale)]} />
      <Header locale={safeLocale} messages={messages} user={user} />
      <main className="flex-1">{children}</main>
      <Footer locale={safeLocale} messages={messages} />
    </div>
  );
}

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'zh' }, { locale: 'ja' }, { locale: 'ko' }];
}
