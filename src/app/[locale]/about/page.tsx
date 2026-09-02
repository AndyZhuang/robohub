import { AboutPage } from './[...slug]/AboutClient';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export const dynamic = 'auto';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AboutPage locale={locale} slug={[]} />;
}
