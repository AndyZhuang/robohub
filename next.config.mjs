/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === 'export';
const isStandalone = process.env.NEXT_OUTPUT === 'standalone';

const nextConfig = {
  // Static export mode (Cloudflare Pages / any CDN) — NEXT_OUTPUT=export
  ...(isExport ? { output: 'export', trailingSlash: true } : {}),
  // Standalone server output (Docker on a VPS) — NEXT_OUTPUT=standalone
  ...(isStandalone ? { output: 'standalone' } : {}),
  images: isExport
    ? { unoptimized: true }
    : { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
