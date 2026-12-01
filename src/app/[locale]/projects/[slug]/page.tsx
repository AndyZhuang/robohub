import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, Star, GitFork, Download, Github, ExternalLink, ShoppingCart } from 'lucide-react';
import { query, queryOne, run } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/JsonLd';
import { getMessages } from '@/lib/messages';
import { isLocale, type Locale } from '@/lib/i18n';
import { formatNumber, parseTags, timeAgo } from '@/lib/utils';
import { pageMeta } from '@/lib/seo';
import { softwareSchema, breadcrumbSchema } from '@/lib/schemas';

export const dynamic = 'auto';
export async function generateStaticParams() {
  const rows = query<{ slug: string }>(`SELECT slug FROM projects`);
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const p = queryOne<any>(
    `SELECT name, tagline, description, github_url, license, category FROM projects WHERE slug = ?`,
    [slug]
  );
  if (!p) return {};
  const desc = p.description?.slice(0, 155) || p.tagline || '';
  return pageMeta({
    locale: locale as Locale,
    path: `projects/${slug}`,
    title: `${p.name} — ${m.project.title}`,
    description: desc,
    type: 'article',
    keywords: [p.name, p.category, p.license, 'open source robotics', m.project.title].filter(Boolean) as string[],
    publishedTime: p.created_at,
    modifiedTime: p.updated_at,
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const messages = getMessages(locale);
  const prefix = `/${locale}`;

  const project = queryOne<any>(`SELECT * FROM projects WHERE slug = ?`, [slug]);
  if (!project) notFound();

  try { run('UPDATE projects SET download_count = download_count + 1 WHERE id = ?', [project.id]); } catch {}

  const tags = parseTags(project.tags);
  const owner = queryOne<any>(`SELECT name, image, reputation FROM users WHERE id = ?`, [project.owner_id]);

  // Related products (matching tags/category)
  const relatedProducts = query<any>(
    `SELECT p.id, p.name, p.slug, p.price, p.currency, p.condition, p.tagline, p.specs_json
     FROM products p WHERE p.status = 'active' LIMIT 4`
  );

  const ldCode = softwareSchema({
    locale: locale as Locale,
    slug: project.slug,
    name: project.name,
    description: project.description || project.tagline || project.name,
    githubUrl: project.github_url,
    websiteUrl: project.website_url,
    license: project.license,
    stars: project.stars || 0,
    forks: project.forks || 0,
    dateCreated: project.created_at,
    dateModified: project.updated_at,
  });
  const ldCrumbs = breadcrumbSchema(locale as Locale, `projects/${project.slug}`, [
    { name: messages.site.name, path: '' },
    { name: messages.nav.projects, path: 'projects' },
    { name: project.name, path: `projects/${project.slug}` },
  ]);

  return (
    <div className="container py-8">
      <JsonLd data={[ldCode, ldCrumbs]} />
      <Link href={`${prefix}/projects`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> {messages.project.title}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{project.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">{project.tagline}</p>
            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Star className="w-4 h-4" />{formatNumber(project.stars)} {messages.project.stars}</span>
              <span className="flex items-center gap-1"><GitFork className="w-4 h-4" />{formatNumber(project.forks)} {messages.project.forks}</span>
              <span className="flex items-center gap-1"><Download className="w-4 h-4" />{formatNumber(project.download_count)} {messages.project.downloads}</span>
              <span>Updated {timeAgo(project.updated_at)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {project.license && <Badge variant="secondary">{messages.project.license}: {project.license}</Badge>}
            {tags.map((t) => (
              <Badge key={t} variant="outline">{t}</Badge>
            ))}
          </div>

          <Card>
            <CardContent className="p-6 prose max-w-none dark:prose-invert">
              <pre className="whitespace-pre-wrap font-sans bg-transparent p-0 m-0 text-sm leading-relaxed">{project.description}</pre>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardContent className="p-6 space-y-3">
              {project.github_url && (
                <a href={project.github_url} className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" target="_blank" rel="noopener noreferrer">
                    <Github className="w-4 h-4 mr-2" /> {messages.project.view_github}
                  </a>
              )}
              {project.website_url && (
                <a href={project.website_url} className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" /> Website
                  </a>
              )}
              {relatedProducts.length > 0 && (
                <Link href={`${prefix} className="w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"/products`}>
                    <ShoppingCart className="w-4 h-4 mr-2" /> {messages.project.buy_parts}
                  </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Maintained by</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold">
                  {owner?.name?.[0] || '?'}
                </div>
                <div>
                  <div className="font-medium">{owner?.name || 'Anonymous'}</div>
                  <div className="text-xs text-muted-foreground">{owner?.reputation || 0} reputation</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
