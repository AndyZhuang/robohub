import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: {
    default: 'RoboHub — The Global Vertical Platform for Robots',
    template: '%s | RoboHub',
  },
  description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community — all in one place for the robotics industry.',
  keywords: ['robots', 'robotics', 'humanoid', 'cobot', 'industrial robot', 'ROS', 'open source', 'robot marketplace', 'robot forum'],
  authors: [{ name: 'RoboHub' }],
  openGraph: {
    type: 'website',
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: "The world's largest vertical platform for robots.",
    siteName: 'RoboHub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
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
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
