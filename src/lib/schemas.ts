import { SITE_URL, SITE_NAME, canonical } from './seo';
import type { Locale } from './i18n';

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

/** Organization + WebSite (root of every page) */
export function orgSchema(locale: Locale) {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.svg`, width: 512, height: 512 },
    image: `${SITE_URL}/og.png`,
    description:
      'RoboHub is the global vertical platform for robots — marketplace, Q&A, wiki, open-source projects and community in one place.',
    sameAs: ['https://github.com/AndyZhuang/robohub'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'hello@robohub.ai',
      availableLanguage: ['en', 'zh', 'ja', 'ko'],
    },
  };
}

export function websiteSchema(locale: Locale) {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: locale,
    description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community for the robotics industry.',
    publisher: { '@id': ORG_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/${locale}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** ItemList for listing pages (marketplace / wiki / qa / projects) */
export function itemListSchema(opts: {
  locale: Locale;
  path: string;
  name: string;
  items: Array<{ name: string; url: string }>;
}) {
  return {
    '@type': 'ItemList',
    name: opts.name,
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: it.url,
    })),
    ...(opts.items.length ? {} : {}),
  };
}

/** Product with Offer + AggregateRating */
export function productSchema(opts: {
  locale: Locale;
  slug: string;
  name: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  condition?: string;
  image?: string;
  sku?: string;
  rating?: number;
  reviewCount?: number;
  location?: string;
  dateModified?: number;
}) {
  const url = canonical(opts.locale, `products/${opts.slug}`);
  const availability =
    opts.condition === 'used' || opts.condition === 'refurbished'
      ? 'https://schema.org/UsedCondition'
      : 'https://schema.org/NewCondition';
  const schema: Record<string, any> = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: opts.name,
    description: opts.description,
    url,
    brand: { '@type': 'Brand', name: opts.brand },
    category: opts.category,
    ...(opts.image ? { image: opts.image } : {}),
    ...(opts.sku ? { sku: opts.sku } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: opts.currency,
      price: (opts.price / 100).toFixed(2),
      availability,
      itemCondition: availability,
      seller: { '@id': ORG_ID },
      ...(opts.location ? { areaServed: opts.location } : {}),
    },
  };
  if (opts.rating && opts.reviewCount) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: opts.rating.toFixed(1),
      reviewCount: opts.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }
  if (opts.dateModified) schema.dateModified = new Date(opts.dateModified).toISOString();
  return schema;
}

/** TechArticle / Article for wiki pages */
export function articleSchema(opts: {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  body: string;
  datePublished: number;
  dateModified: number;
  contributorCount: number;
  revisionCount: number;
}) {
  const url = canonical(opts.locale, `wiki/${opts.slug}`);
  return {
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: opts.title,
    description: opts.description,
    url,
    inLanguage: opts.locale,
    articleBody: opts.body.slice(0, 12000),
    datePublished: new Date(opts.datePublished).toISOString(),
    dateModified: new Date(opts.dateModified).toISOString(),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    isAccessibleForFree: true,
    ...(opts.contributorCount ? { contributor: Array.from({ length: Math.min(opts.contributorCount, 5) }, (_, i) => ({ '@type': 'Person', name: `RoboHub Contributor ${i + 1}` })) } : {}),
    interactionStatistic: {
      '@type': 'InteractionCounter',
      interactionType: 'https://schema.org/ReadAction',
      userInteractionCount: opts.revisionCount,
    },
  };
}

/** QAPage for Q&A threads — the highest-value GEO schema */
export function qapageSchema(opts: {
  locale: Locale;
  id: string;
  title: string;
  body: string;
  dateCreated: number;
  voteCount: number;
  answerCount: number;
  answers: Array<{ body: string; dateCreated: number; voteCount: number; accepted: boolean; author?: string }>;
  tags?: string[];
}) {
  const url = canonical(opts.locale, `qa/${opts.id}`);
  return {
    '@type': 'QAPage',
    '@id': `${url}#qa`,
    mainEntity: {
      '@type': 'Question',
      name: opts.title,
      text: opts.body,
      answerCount: opts.answerCount,
      upvoteCount: opts.voteCount,
      dateCreated: new Date(opts.dateCreated).toISOString(),
      url,
      author: { '@type': 'Organization', name: SITE_NAME },
      ...(opts.tags?.length ? { keywords: opts.tags.join(', ') } : {}),
      acceptedAnswer: opts.answers.find((a) => a.accepted)
        ? {
            '@type': 'Answer',
            text: opts.answers.find((a) => a.accepted)!.body,
            dateCreated: new Date(opts.answers.find((a) => a.accepted)!.dateCreated).toISOString(),
            upvoteCount: opts.answers.find((a) => a.accepted)!.voteCount,
            url: `${url}#answer`,
          }
        : undefined,
      suggestedAnswer: opts.answers
        .filter((a) => !a.accepted)
        .map((a) => ({
          '@type': 'Answer',
          text: a.body,
          dateCreated: new Date(a.dateCreated).toISOString(),
          upvoteCount: a.voteCount,
          url: `${url}#answer`,
          ...(a.author ? { author: { '@type': 'Person', name: a.author } } : {}),
        })),
    },
  };
}

/** SoftwareSourceCode for open-source projects */
export function softwareSchema(opts: {
  locale: Locale;
  slug: string;
  name: string;
  description: string;
  githubUrl?: string;
  websiteUrl?: string;
  license?: string;
  stars: number;
  forks: number;
  language?: string;
  dateCreated: number;
  dateModified: number;
}) {
  const url = canonical(opts.locale, `projects/${opts.slug}`);
  return {
    '@type': 'SoftwareSourceCode',
    '@id': `${url}#code`,
    name: opts.name,
    description: opts.description,
    url,
    codeRepository: opts.githubUrl,
    ...(opts.websiteUrl ? { targetProduct: opts.websiteUrl } : {}),
    ...(opts.license ? { license: opts.license } : {}),
    ...(opts.language ? { programmingLanguage: opts.language } : {}),
    interactionStatistic: {
      '@type': 'InteractionCounter',
      interactionType: 'https://schema.org/LikeAction',
      userInteractionCount: opts.stars,
    },
    author: { '@id': ORG_ID },
    dateCreated: new Date(opts.dateCreated).toISOString(),
    dateModified: new Date(opts.dateModified).toISOString(),
  };
}

/** DiscussionForumPosting for community */
export function discussionSchema(opts: {
  locale: Locale;
  id: string;
  title: string;
  body: string;
  dateCreated: number;
  replyCount: number;
  voteCount: number;
  category?: string;
}) {
  const url = canonical(opts.locale, `community#${opts.id}`);
  return {
    '@type': 'DiscussionForumPosting',
    '@id': `${url}#post`,
    headline: opts.title,
    text: opts.body,
    url,
    datePublished: new Date(opts.dateCreated).toISOString(),
    interactionStatistic: [
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/CommentAction',
        userInteractionCount: opts.replyCount,
      },
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/LikeAction',
        userInteractionCount: opts.voteCount,
      },
    ],
    author: { '@id': ORG_ID },
    ...(opts.category ? { articleSection: opts.category } : {}),
  };
}

/** BreadcrumbList */
export function breadcrumbSchema(locale: Locale, path: string, crumbs: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: canonical(locale, c.path),
    })),
  };
}

/** FAQPage — for AI assistant / help content */
export function faqSchema(items: Array<{ q: string; a: string }>) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}
