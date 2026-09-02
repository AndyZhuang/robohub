'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ShoppingCart, MessageSquare, BookOpen, Code2, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchableItem {
  type: 'product' | 'question' | 'wiki' | 'project' | 'discussion';
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
}

const TYPE_URL: Record<SearchableItem['type'], (slug: string) => string> = {
  product: (s) => `/products/${s}`,
  question: (s) => `/qa/${s}`,
  wiki: (s) => `/wiki/${s}`,
  project: (s) => `/projects/${s}`,
  discussion: (s) => `/community#${s}`,
};

const TYPE_ICONS: Record<string, any> = {
  product: ShoppingCart,
  question: MessageSquare,
  wiki: BookOpen,
  project: Code2,
  discussion: Users,
};

const TYPE_COLORS: Record<string, string> = {
  product: 'text-cyan-600',
  question: 'text-blue-600',
  wiki: 'text-purple-600',
  project: 'text-pink-600',
  discussion: 'text-orange-600',
};

interface Props {
  prefix: string;
  placeholder: string;
  corpus: SearchableItem[];
}

export function SearchClient({ prefix, placeholder, corpus }: Props) {
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    if (!q.trim()) return [];
    const needle = q.toLowerCase();
    return corpus
      .filter((r) =>
        (r.title + ' ' + (r.excerpt || '') + ' ' + (r.category || '')).toLowerCase().includes(needle)
      )
      .slice(0, 30);
  }, [q, corpus]);

  const grouped = useMemo(() => {
    const g: Record<string, SearchableItem[]> = {};
    for (const r of results) {
      (g[r.type] = g[r.type] || []).push(r);
    }
    return g;
  }, [results]);

  return (
    <div className="container py-12">
      <h1 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-2">
        <Search className="w-6 h-6" />
        {placeholder}
      </h1>

      <div className="mb-8">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          autoFocus
        />
      </div>

      {q && (
        <div className="mb-6 text-muted-foreground">
          {results.length} results for &quot;<span className="text-foreground font-medium">{q}</span>&quot;
          {results.length > 0 && (
            <span className="ml-2 text-xs">— {Object.keys(grouped).map((k) => `${k} (${grouped[k].length})`).join(', ')}</span>
          )}
        </div>
      )}

      <div className="space-y-3">
        {results.map((r, idx) => {
          const Icon = TYPE_ICONS[r.type] || Search;
          return (
            <Link
              key={`${r.type}-${r.id}-${idx}`}
              href={prefix + TYPE_URL[r.type](r.slug)}
              className={cn(
                'flex items-start gap-3 p-4 rounded-lg border bg-card hover:shadow-md transition-shadow'
              )}
            >
              <Icon className={`w-5 h-5 ${TYPE_COLORS[r.type]} mt-1 shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium line-clamp-1">{r.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full border">{r.type}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{r.excerpt}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {q && results.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No results found for &quot;{q}&quot;</p>
          <p className="text-sm mt-2">Try different keywords, or browse the modules directly.</p>
        </div>
      )}

      {!q && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">Start typing to search across {corpus.length} items (products, Q&amp;A, wiki, projects, discussions).</p>
        </div>
      )}
    </div>
  );
}
