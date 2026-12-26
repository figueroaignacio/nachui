import { withContentCollections } from '@content-collections/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: "base-uri 'self'; form-action 'self'; frame-ancestors 'self'; object-src 'none'",
  },
];

const nextConfig: NextConfig = {
  typedRoutes: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  async rewrites() {
    return [
      {
        source: '/:locale(en|es)/docs.md',
        destination: '/api/docs-md/:locale',
      },
      {
        source: '/:locale(en|es)/docs/:slug*.md',
        destination: '/api/docs-md/:locale/:slug*',
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/:locale(en|es)/docs/components/:path*',
        destination: '/:locale/docs/elements/ui/:path*',
        permanent: true,
      },
      {
        source: '/:locale(en|es)/docs/layout/:path*',
        destination: '/:locale/docs/elements/layout/:path*',
        permanent: true,
      },
      {
        source: '/docs/components/:path*',
        destination: '/docs/elements/ui/:path*',
        permanent: true,
      },
      {
        source: '/docs/layout/:path*',
        destination: '/docs/elements/layout/:path*',
        permanent: true,
      },
      {
        source: '/:locale(en|es)/docs/elements/hybrids/:path*',
        destination: '/:locale/docs/elements/ai',
        permanent: true,
      },
      {
        source: '/docs/elements/hybrids/:path*',
        destination: '/docs/elements/ai',
        permanent: true,
      },
      {
        source: '/:locale(en|es)/components/:slug',
        destination: '/:locale/docs/elements/ui/:slug',
        permanent: true,
      },
      {
        source: '/components/:slug',
        destination: '/docs/elements/ui/:slug',
        permanent: true,
      },
      {
        source: '/:locale(en|es)/skills/:path*',
        destination: '/:locale/docs/concepts/skills',
        permanent: true,
      },
      {
        source: '/skills/:path*',
        destination: '/docs/concepts/skills',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'github.com',
      },
    ],
  },
};

export default withContentCollections(withNextIntl(nextConfig));
