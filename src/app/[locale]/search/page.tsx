import Link from 'next/link';
import { Search, ShoppingCart, MessageSquare, BookOpen, Code2, Users } from 'lucide-react';
import { globalSearch } from '@/lib/search';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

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

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  const { q } = await searchParams;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const results = q ? await globalSearch(q, 30) : [];

  return (
    <div className="container py-12">
      <h1 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-2">
        <Search className="w-6 h-6" />
        {messages.common.search_placeholder}
      </h1>

      <form className="mb-8">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={messages.common.search_placeholder}
          className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </form>

      {q && (
        <div className="mb-6 text-muted-foreground">
          {results.length} results for &quot;<span className="text-foreground font-medium">{q}</span>&quot;
        </div>
      )}

      <div className="space-y-3">
        {results.map((r, idx) => {
          const Icon = TYPE_ICONS[r.type] || Search;
          return (
            <Link key={`${r.type}-${r.id}-${idx}`} href={`${prefix}${r.url}`} className="block">
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-start gap-3">
                  <Icon className={`w-5 h-5 ${TYPE_COLORS[r.type]} mt-1 shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium line-clamp-1">{r.title}</h3>
                      <Badge variant="outline" className="text-xs capitalize">{r.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{r.excerpt}</p>
                  </div>
                </CardContent>
              </Card>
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
    </div>
  );
}
