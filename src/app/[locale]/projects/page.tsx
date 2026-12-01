import Link from 'next/link';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { pageMeta, SITE_URL } from '@/lib/seo';
import { itemListSchema } from '@/lib/schemas';
import { Code2, Star, GitFork, Download } from 'lucide-react';
import { query } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatNumber, parseTags } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-static';

const CATEGORY_LABELS: Record<string, { en: string; zh: string; icon: string }> = {
  humanoid: { en: 'Humanoids', zh: '人形机器人', icon: '🧍' },
  quadruped: { en: 'Quadrupeds', zh: '四足机器人', icon: '🐕' },
  arm: { en: 'Robot Arms', zh: '机械臂', icon: '🦾' },
  gripper: { en: 'Grippers', zh: '灵巧手', icon: '✊' },
  mobile: { en: 'Mobile Robots', zh: '移动机器人', icon: '🚗' },
  drone: { en: 'Drones', zh: '无人机', icon: '🚁' },
  algorithm: { en: 'Algorithms', zh: '算法', icon: '🧠' },
  simulation: { en: 'Simulation', zh: '仿真', icon: '🌐' },
  sensor: { en: 'Sensors', zh: '传感器', icon: '📡' },
  software: { en: 'Software', zh: '软件', icon: '💾' },
  other: { en: 'Other', zh: '其他', icon: '📦' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'projects',
    title: `${m.project.title} — ${m.site.tagline}`,
    description: m.project.subtitle,
    keywords: ['open source robotics', 'robotics github projects', 'ROS2 open source', 'robot arm open source', 'DIY humanoid robot', 'robotics code'],
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const projects = query<any>(`SELECT * FROM projects WHERE status = 'published' ORDER BY stars DESC`);

  // Group
  const grouped: Record<string, any[]> = {};
  for (const p of projects) {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  }




  const ldItems = itemListSchema({
    locale: locale as Locale,
    path: 'projects',
    name: messages.project.title,
    items: projects.map((x: any) => ({ name: x.title || x.name, url: `${SITE_URL}${prefix}/projects/${x.slug}` })),
  });

  return (
    <>
      <JsonLd data={ldItems} />
      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">{messages.project.title}</h1>
          <p className="text-muted-foreground mt-2">{messages.project.subtitle}</p>
          <div className="text-sm text-muted-foreground mt-2">
            {projects.length} open-source projects · {formatNumber(projects.reduce((s, p) => s + (p.stars || 0), 0))} total stars
          </div>
        </div>
  
        <div className="space-y-10">
          {Object.entries(grouped).map(([cat, items]) => {
            const label = CATEGORY_LABELS[cat] || { en: cat, zh: cat, icon: '📦' };
            return (
              <section key={cat}>
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-4">
                  <span className="text-3xl">{label.icon}</span>
                  {locale === 'zh' ? label.zh : label.en}
                  <Badge variant="secondary" className="ml-2">{items.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((p) => (
                    <ProjectCard key={p.id} project={p} locale={locale} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
  }

  function ProjectCard({ project, locale }: { project: any; locale: Locale }) {
    const tags = parseTags(project.tags);
    return (
      <Link href={`/${locale}/projects/${project.slug}`} className="block">
        <Card className="h-full hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <h3 className="font-semibold line-clamp-1 mb-1">{project.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3 min-h-[2.5em]">{project.tagline}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><Star className="w-3 h-3" />{formatNumber(project.stars)}</span>
              <span className="flex items-center gap-1"><GitFork className="w-3 h-3" />{formatNumber(project.forks)}</span>
              <span className="flex items-center gap-1"><Download className="w-3 h-3" />{formatNumber(project.download_count)}</span>
            </div>
            {project.license && <Badge variant="outline" className="text-xs">{project.license}</Badge>}
          </CardContent>
        </Card>
      </Link>
  );
}
