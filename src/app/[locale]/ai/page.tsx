import { AIAssistantClient } from './AIAssistantClient';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function AIPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AIAssistantClient locale={locale} />;
}
