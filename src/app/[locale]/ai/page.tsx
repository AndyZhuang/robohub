import { query } from '@/lib/db';
import { AIAssistantClient, type ProductForAI } from './AIAssistantClient';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

export default async function AIPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Ship a small product catalog to the client so the rule engine can run in-browser
  const raw = query<ProductForAI>(
    `SELECT p.id, p.slug, p.name, p.tagline, p.price, p.currency, p.specs_json,
            b.name as brand_name, c.name as category_name
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.status = 'active'`
  );
  const products: ProductForAI[] = JSON.parse(JSON.stringify(raw));
  return <AIAssistantClient locale={locale} products={products} />;
}
