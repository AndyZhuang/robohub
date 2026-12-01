// Batch-add generateMetadata + ItemList JSON-LD to listing pages
const fs = require('node:fs');

const edits = [
  {
    file: 'D:/export/robohub/src/app/[locale]/wiki/page.tsx',
    metaFn: `
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'wiki',
    title: \`\${m.wiki.title} — \${m.site.tagline}\`,
    description: m.wiki.subtitle,
    keywords: ['robotics wiki', 'robot knowledge base', 'ROS tutorial', 'robot encyclopedia', 'robot standards', 'humanoid robot guide', 'robotics documentation'],
  });
}
`,
    imports: [
      "import type { Metadata } from 'next';",
      "import { JsonLd } from '@/components/seo/JsonLd';",
      "import { pageMeta, SITE_URL } from '@/lib/seo';",
      "import { itemListSchema } from '@/lib/schemas';",
    ],
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/qa/page.tsx',
    metaFn: `
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'qa',
    title: \`\${m.qa.title} — \${m.site.tagline}\`,
    description: m.qa.subtitle,
    keywords: ['robotics forum', 'robot questions answers', 'ROS2 help', 'robot troubleshooting', 'humanoid robot help', 'robot programming question'],
  });
}
`,
    imports: [
      "import type { Metadata } from 'next';",
      "import { JsonLd } from '@/components/seo/JsonLd';",
      "import { pageMeta, SITE_URL } from '@/lib/seo';",
      "import { itemListSchema } from '@/lib/schemas';",
    ],
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/projects/page.tsx',
    metaFn: `
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'projects',
    title: \`\${m.project.title} — \${m.site.tagline}\`,
    description: m.project.subtitle,
    keywords: ['open source robotics', 'robotics github projects', 'ROS2 open source', 'robot arm open source', 'DIY humanoid robot', 'robotics code'],
  });
}
`,
    imports: [
      "import type { Metadata } from 'next';",
      "import { JsonLd } from '@/components/seo/JsonLd';",
      "import { pageMeta, SITE_URL } from '@/lib/seo';",
      "import { itemListSchema } from '@/lib/schemas';",
    ],
  },
  {
    file: 'D:/export/robohub/src/app/[locale]/community/page.tsx',
    metaFn: `
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({
    locale: locale as Locale,
    path: 'community',
    title: \`\${m.community.title} — \${m.site.tagline}\`,
    description: m.community.subtitle,
    keywords: ['robotics community', 'robotics jobs', 'robotics discussion', 'robotics help', 'robotics news', 'robotics showcase'],
  });
}
`,
    imports: [
      "import type { Metadata } from 'next';",
      "import { JsonLd } from '@/components/seo/JsonLd';",
      "import { pageMeta, SITE_URL } from '@/lib/seo';",
      "import { itemListSchema } from '@/lib/schemas';",
    ],
  },
];

for (const ed of edits) {
  let c = fs.readFileSync(ed.file, 'utf8');
  // add imports after the first import line
  const firstImportEnd = c.indexOf('\n', c.indexOf('import '));
  const newImports = ed.imports.filter((i) => !c.includes(i)).join('\n');
  if (newImports) {
    c = c.slice(0, firstImportEnd + 1) + newImports + '\n' + c.slice(firstImportEnd + 1);
  }
  // insert metaFn before "export default async function"
  if (!c.includes('generateMetadata')) {
    const marker = 'export default async function';
    const idx = c.indexOf(marker);
    c = c.slice(0, idx) + ed.metaFn.trim() + '\n\n' + c.slice(idx);
  }
  fs.writeFileSync(ed.file, c, 'utf8');
  console.log('updated', ed.file.replace('D:/export/robohub/', ''));
}
