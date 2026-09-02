import { query } from '@/lib/db';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { SearchClient, type SearchableItem } from './SearchClient';

export const dynamic = 'auto';

export default async function SearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  // Build a single in-memory searchable corpus (small dataset, fine to ship to client)
  const rawProducts = query<SearchableItem>(
    `SELECT 'product' as type, id, slug, name as title, tagline as excerpt, '' as category FROM products WHERE status='active'`
  );
  const questions = query<SearchableItem>(
    `SELECT 'question' as type, id, id as slug, title, substr(body,1,160) as excerpt, tags as category FROM questions`
  );
  const wiki = query<SearchableItem>(
    `SELECT 'wiki' as type, id, slug, title, excerpt, category FROM wiki_pages`
  );
  const projects = query<SearchableItem>(
    `SELECT 'project' as type, id, slug, name as title, description as excerpt, license as category FROM projects`
  );
  const discussions = query<SearchableItem>(
    `SELECT 'discussion' as type, id, id as slug, title, substr(body,1,160) as excerpt, category FROM discussions`
  );
  const corpus: SearchableItem[] = JSON.parse(JSON.stringify([...rawProducts, ...questions, ...wiki, ...projects, ...discussions]));

  return (
    <SearchClient
      prefix={prefix}
      placeholder={messages.common.search_placeholder}
      corpus={corpus}
    />
  );
}
