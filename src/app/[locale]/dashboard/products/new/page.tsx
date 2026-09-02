import Link from 'next/link';
import { ArrowLeft, Plus, Upload, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { getMessages } from '@/lib/messages';
import { isLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  return (
    <div className="container py-8 max-w-3xl">
      <Link href={`${prefix}/dashboard`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.nav.dashboard}
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white">
          <Plus className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            {locale === 'zh' ? '发布机器人' : 'List a Robot'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {locale === 'zh'
              ? '上架新机、二手机器人或组件'
              : 'List a new, used, or component robot'}
          </p>
        </div>
      </div>

      <div className="bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-lg p-4 mb-6 text-sm">
        {locale === 'zh'
          ? '🔒 发布功能需要登录。MVP 阶段已可浏览所有内容，发布功能将在 v0.2 上线（用户认证完成后）。'
          : '🔒 Listing requires sign-in. Browsing is fully open in MVP; posting will go live in v0.2 once auth is wired up.'}
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">{locale === 'zh' ? '商品名称' : 'Product Name'} *</Label>
              <Input id="name" placeholder={locale === 'zh' ? '例：Unitree G1' : 'e.g. Unitree G1'} className="mt-2" disabled />
            </div>
            <div>
              <Label htmlFor="model">{locale === 'zh' ? '型号' : 'Model'} *</Label>
              <Input id="model" placeholder={locale === 'zh' ? '例：G1 Basic' : 'e.g. G1 Basic'} className="mt-2" disabled />
            </div>
          </div>
          <div>
            <Label htmlFor="brand">{locale === 'zh' ? '品牌' : 'Brand'}</Label>
            <Input id="brand" placeholder={locale === 'zh' ? '例：Unitree Robotics' : 'e.g. Unitree Robotics'} className="mt-2" disabled />
          </div>
          <div>
            <Label htmlFor="description">{locale === 'zh' ? '详细描述' : 'Detailed Description'} *</Label>
            <Textarea id="description" rows={6} placeholder={locale === 'zh' ? '规格、应用场景、配套等...' : 'Specs, use cases, accessories...'} className="mt-2" disabled />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">{locale === 'zh' ? '价格（USD）' : 'Price (USD)'} *</Label>
              <Input id="price" type="number" placeholder="17990" className="mt-2" disabled />
            </div>
            <div>
              <Label htmlFor="condition">{locale === 'zh' ? '成色' : 'Condition'}</Label>
              <Input id="condition" placeholder={locale === 'zh' ? '全新 / 二手 / 翻新' : 'New / Used / Refurbished'} className="mt-2" disabled />
            </div>
          </div>
          <div>
            <Label>{locale === 'zh' ? '图片' : 'Images'}</Label>
            <div className="mt-2 border-2 border-dashed rounded-lg p-6 text-center text-sm text-muted-foreground">
              <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
              {locale === 'zh' ? '拖拽图片到此处或点击上传（v0.2 上线）' : 'Drag images here or click to upload (v0.2)'}
            </div>
          </div>
          <div className="flex items-center justify-between pt-4 border-t">
            <Link href={`${prefix}/dashboard`} className="text-sm text-muted-foreground hover:text-foreground">
              {messages.common.cancel}
            </Link>
            <Button disabled>
              <Upload className="w-4 h-4 mr-2" />
              {locale === 'zh' ? '发布（v0.2）' : 'Publish (v0.2)'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
