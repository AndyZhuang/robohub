import Link from 'next/link';
import { LayoutDashboard, ShoppingCart, MessageSquare, Code2, Plus } from 'lucide-react';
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
        <LayoutDashboard className="w-7 h-7" /> {messages.nav.dashboard}
      </h1>
      <p className="text-muted-foreground mb-8">
        {locale === 'zh' ? '管理你的商品、问答、项目' : 'Manage your products, questions, and projects'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <ShoppingCart className="w-8 h-8 text-cyan-600 mb-3" />
            <h3 className="font-semibold mb-1">My Products</h3>
            <p className="text-sm text-muted-foreground mb-3">0 listings</p>
            <Button asChild variant="outline" className="w-full">
              <Link href={`${prefix}/dashboard/products/new`}>
                <Plus className="w-4 h-4 mr-1" /> Add Product
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <MessageSquare className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-semibold mb-1">My Q&A</h3>
            <p className="text-sm text-muted-foreground mb-3">0 questions / 0 answers</p>
            <Button asChild variant="outline" className="w-full">
              <Link href={`${prefix}/qa/ask`}>
                <Plus className="w-4 h-4 mr-1" /> Ask Question
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <Code2 className="w-8 h-8 text-pink-600 mb-3" />
            <h3 className="font-semibold mb-1">My Projects</h3>
            <p className="text-sm text-muted-foreground mb-3">0 projects</p>
            <Button variant="outline" className="w-full" disabled>
              <Plus className="w-4 h-4 mr-1" /> Submit Project (coming soon)
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 p-6 rounded-lg border border-dashed bg-muted/30 text-center">
        <p className="text-muted-foreground text-sm">
          {locale === 'zh'
            ? '🚧 完整的用户中心（认证、个人主页、收藏、通知）将在 v2.0 上线。'
            : '🚧 Full user center (auth, profile, bookmarks, notifications) coming in v2.0.'}
        </p>
      </div>
    </div>
  );
}
