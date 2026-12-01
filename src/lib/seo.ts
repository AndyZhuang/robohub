import type { Metadata } from 'next';
import { locales, localeHtmlLang, type Locale } from './i18n';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://robohub.ai').replace(/\/$/, '');
export const SITE_NAME = 'RoboHub';
export const SITE_HANDLE = '@robohub';

export const OG_IMAGE = `${SITE_URL}/og.png`;
export const OG_IMAGE_ALT = 'RoboHub — The Global Vertical Platform for Robots';

export const LOCALE_PATHS: Record<Locale, string> = {
  en: '/en',
  zh: '/zh',
  ja: '/ja',
  ko: '/ko',
};

export const LOCALE_OG: Record<Locale, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  ja: 'ja_JP',
  ko: 'ko_KR',
};

/**
 * Build the "same page, other language" URL map for hreflang alternates.
 * `path` is the path AFTER the locale segment, e.g. "/products/unitree-g1".
 */
export function alternateLanguages(path: string): Record<string, string> {
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  const out: Record<string, string> = {};
  for (const l of locales) {
    out[localeHtmlLang[l]] = clean ? `${SITE_URL}/${l}/${clean}` : `${SITE_URL}/${l}`;
  }
  return out;
}

/**
 * Canonical URL for a locale + path.
 */
export function canonical(locale: Locale, path: string): string {
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? `${SITE_URL}/${locale}/${clean}` : `${SITE_URL}/${locale}`;
}

interface PageMetaInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  publishedTime?: string | number;
  modifiedTime?: string | number;
  keywords?: string[];
  images?: string[];
  noIndex?: boolean;
}

/**
 * Standard page metadata with canonical + hreflang + OG/Twitter.
 */
export function pageMeta({
  locale,
  path,
  title,
  description,
  type = 'website',
  publishedTime,
  modifiedTime,
  keywords,
  images,
  noIndex,
}: PageMetaInput): Metadata {
  const url = canonical(locale, path);
  return {
    title,
    description,
    keywords: keywords?.length ? keywords : undefined,
    alternates: {
      canonical: url,
      languages: alternateLanguages(path),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: LOCALE_OG[locale],
      type,
      images: images?.length ? images : [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
      ...(publishedTime ? { publishedTime: toISO(publishedTime) } : {}),
      ...(modifiedTime ? { modifiedTime: toISO(modifiedTime) } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: images?.length ? images : [OG_IMAGE],
      creator: SITE_HANDLE,
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : { robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } }),
  };
}

function toISO(t: string | number): string {
  if (typeof t === 'number') return new Date(t).toISOString();
  const d = new Date(t);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}
