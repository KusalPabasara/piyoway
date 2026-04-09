import { withSentryConfig } from "@sentry/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 86400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
      {
        protocol: 'https',
        hostname: 'flagcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'platform-lookaside.fbsbx.com',
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  org: "university-of-moratuwa-44",
  project: "javascript-nextjs",

  // Upload source maps for readable stack traces in Sentry
  silent: !process.env.CI,

  // Wider instrumentation for server-side tracing
  widenClientFileUpload: true,

  // Hides Sentry source maps from browser devtools
  hideSourceMaps: true,

  // Reduces bundle size by tree-shaking debug code
  disableLogger: true,

  // Automatically tree-shake unneeded Sentry code
  automaticVercelMonitors: false,
});
