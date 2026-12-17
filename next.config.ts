/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
    ],
    // Site graphics such as /brand/arrow.svg go through next/image. Safe here
    // because every SVG is our own file in /public: nothing user-supplied is
    // ever served, and the CSP below sandboxes them anyway.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Basic protections for every page. Order pages carry their access token in
  // the URL, so the referrer is trimmed to the origin when leaving the site.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // No other site may frame these pages (clickjacking on checkout).
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The kit was split into White Kit and Blue Kit (Dec 2026); the white one is the default.
      { source: '/store/kit', destination: '/store/white-kit', permanent: true },
      // The page moved from the singular route; keep old links working.
      { source: '/achievement', destination: '/achievements', permanent: true },
    ];
  },
};

export default nextConfig;
