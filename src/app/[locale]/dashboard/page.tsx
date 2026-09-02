import Link from 'next/link';
import { LayoutDashboard, ShoppingCart, MessageSquare, Code2, Plus, Sparkles, Bookmark, Bell } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
        <LayoutDashboard className="w-7 h-7" /> {messages.dashboard.title}
      </h1>
      <p className="text-muted-foreground mb-8">{messages.dashboard.welcome}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <ShoppingCart className="w-8 h-8 text-cyan-600 mb-3" />
            <h3 className="font-semibold mb-1">{messages.dashboard.my_products}</h3>
            <p className="text-sm text-muted-foreground mb-3">0 listings</p>
            <Link href={`${prefix} className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/dashboard/products/new`}>
                <Plus className="w-4 h-4 mr-1" /> {messages.dashboard.create_product}
              </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <MessageSquare className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-semibold mb-1">{messages.dashboard.my_questions}</h3>
            <p className="text-sm text-muted-foreground mb-3">0 questions / 0 answers</p>
            <Link href={`${prefix} className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/qa/ask`}>
                <Plus className="w-4 h-4 mr-1" /> {messages.dashboard.create_question}
              </Link>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Code2 className="w-8 h-8 text-pink-600 mb-3" />
            <h3 className="font-semibold mb-1">{messages.dashboard.my_projects}</h3>
            <p className="text-sm text-muted-foreground mb-3">0 projects</p>
            <Button variant="outline" className="w-full" disabled>
              <Plus className="w-4 h-4 mr-1" /> {messages.dashboard.create_project}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-lg border bg-card flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-500 mt-0.5" />
          <div>
            <div className="font-medium text-sm">{messages.nav.ai}</div>
            <div className="text-xs text-muted-foreground">{messages.dashboard.upcoming_features}</div>
          </div>
        </div>
        <div className="p-5 rounded-lg border bg-card flex items-start gap-3">
          <Bookmark className="w-5 h-5 text-emerald-500 mt-0.5" />
          <div>
            <div className="font-medium text-sm">{messages.dashboard.bookmarks}</div>
            <div className="text-xs text-muted-foreground">{messages.dashboard.upcoming_features}</div>
          </div>
        </div>
        <div className="p-5 rounded-lg border bg-card flex items-start gap-3">
          <Bell className="w-5 h-5 text-violet-500 mt-0.5" />
          <div>
            <div className="font-medium text-sm">{messages.dashboard.notifications}</div>
            <div className="text-xs text-muted-foreground">{messages.dashboard.upcoming_features}</div>
          </div>
        </div>
      </div>

      <div className="mt-8 p-6 rounded-lg border border-dashed bg-muted/30 text-center">
        <p className="text-muted-foreground text-sm">
          🚧 {locale === 'zh'
            ? '完整的用户中心（认证、个人主页、收藏、通知）将在 v2.0 上线。'
            : 'Full user center (auth, profile, bookmarks, notifications) coming in v2.0.'}
        </p>
      </div>
    </div>
  );
}
