/**
 * Global full-text search across all entities.
 */
import { query } from './db';

export type SearchResultType = 'product' | 'question' | 'wiki' | 'project' | 'discussion';

export interface SearchResult {
  type: SearchResultType;
  id: string;
  title: string;
  excerpt: string;
  url: string;
  meta?: Record<string, any>;
}

export async function globalSearch(queryText: string, limit = 20): Promise<SearchResult[]> {
  if (!queryText || queryText.trim().length < 2) return [];

  const term = `%${queryText.trim()}%`;
  const perType = Math.floor(limit / 5) + 2;
  const results: SearchResult[] = [];

  const products = query<any>(
    `SELECT id, name, slug, tagline, description FROM products WHERE name LIKE ? OR tagline LIKE ? OR description LIKE ? LIMIT ?`,
    [term, term, term, perType]
  );
  for (const p of products) {
    results.push({
      type: 'product', id: p.id, title: p.name,
      excerpt: p.tagline || (p.description || '').slice(0, 120),
      url: `/products/${p.slug}`,
    });
  }

  const questions = query<any>(
    `SELECT id, title, body, vote_count, answer_count, view_count FROM questions WHERE title LIKE ? OR body LIKE ? LIMIT ?`,
    [term, term, perType]
  );
  for (const it of questions) {
    results.push({
      type: 'question', id: it.id, title: it.title,
      excerpt: (it.body || '').slice(0, 120),
      url: `/qa/${it.id}`,
      meta: { votes: it.vote_count, answers: it.answer_count },
    });
  }

  const wiki = query<any>(
    `SELECT id, title, slug, excerpt, body FROM wiki_pages WHERE title LIKE ? OR excerpt LIKE ? OR body LIKE ? LIMIT ?`,
    [term, term, term, perType]
  );
  for (const w of wiki) {
    results.push({
      type: 'wiki', id: w.id, title: w.title,
      excerpt: w.excerpt || (w.body || '').slice(0, 120),
      url: `/wiki/${w.slug}`,
    });
  }

  const projects = query<any>(
    `SELECT id, name, slug, tagline, description, stars FROM projects WHERE name LIKE ? OR tagline LIKE ? OR description LIKE ? LIMIT ?`,
    [term, term, term, perType]
  );
  for (const p of projects) {
    results.push({
      type: 'project', id: p.id, title: p.name,
      excerpt: p.tagline || (p.description || '').slice(0, 120),
      url: `/projects/${p.slug}`,
      meta: { stars: p.stars },
    });
  }

  const discussions = query<any>(
    `SELECT id, title, body, reply_count FROM discussions WHERE title LIKE ? OR body LIKE ? LIMIT ?`,
    [term, term, perType]
  );
  for (const d of discussions) {
    results.push({
      type: 'discussion', id: d.id, title: d.title,
      excerpt: (d.body || '').slice(0, 120),
      url: `/community#${d.id}`,
      meta: { replies: d.reply_count },
    });
  }

  return results.slice(0, limit);
}
