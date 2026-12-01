/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === 'export';

const nextConfig = {
  // Static export mode (for CDN/static hosting) — enable with NEXT_OUTPUT=export
  ...(isExport ? { output: 'export', trailingSlash: true } : {}),
  images: isExport
    ? { unoptimized: true }
    : { remotePatterns: [{ protocol: 'https', hostname: '**' }] },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
