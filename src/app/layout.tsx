import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SITE_URL, SITE_NAME, SITE_HANDLE, OG_IMAGE } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'RoboHub — The Global Vertical Platform for Robots',
    template: '%s | RoboHub',
  },
  description:
    'RoboHub is the global vertical platform for robotics: marketplace for new/used/refurbished robots, technical Q&A, knowledge base, open-source projects and community — all in one place.',
  applicationName: SITE_NAME,
  keywords: [
    'robotics', 'robot marketplace', 'buy robot', 'humanoid robot', 'robot arm', 'cobot',
    'industrial robot', 'quadruped robot', 'ROS', 'ROS2', 'open source robotics', 'robot wiki',
    'robot forum', 'robot Q&A', 'robot parts', 'robot components', 'embodied AI', 'robot arm for sale',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: SITE_URL,
    types: { 'application/rss+xml': `${SITE_URL}/feed.xml` },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community for robotics.',
    url: SITE_URL,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'RoboHub' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: SITE_HANDLE,
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community for robotics.',
    images: [OG_IMAGE],
    creator: SITE_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'technology',
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const themeBootstrap = `(function(){try{var c=document.cookie.match(/theme=(light|dark)/);var s=c?c[1]:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');if(s==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
        />
        <link rel="alternate" hrefLang="en" href={`${SITE_URL}/en`} />
        <link rel="alternate" hrefLang="zh-CN" href={`${SITE_URL}/zh`} />
        <link rel="alternate" hrefLang="ja" href={`${SITE_URL}/ja`} />
        <link rel="alternate" hrefLang="ko" href={`${SITE_URL}/ko`} />
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/en`} />
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
