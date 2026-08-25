import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: {
    default: 'RoboHub — The Global Vertical Platform for Robots',
    template: '%s | RoboHub',
  },
  description:
    'Marketplace + Q&A + Wiki + Open-Source Projects + Community — all in one place for the robotics industry.',
  keywords: [
    'robots', 'robotics', 'humanoid', 'cobot', 'industrial robot',
    'ROS', 'open source', 'robot marketplace', 'robot forum',
  ],
  authors: [{ name: 'RoboHub' }],
  openGraph: {
    type: 'website',
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: 'The world\'s largest vertical platform for robots.',
    siteName: 'RoboHub',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RoboHub — The Global Vertical Platform for Robots',
    description: 'Marketplace + Q&A + Wiki + Open-Source Projects + Community',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
