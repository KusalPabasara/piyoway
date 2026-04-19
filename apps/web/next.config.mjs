import { withSentryConfig } from "@sentry/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  async redirects() {
    return [
      {
        source: '/guides',
        destination: '/YourServices',
        permanent: true,
      },
      {
        source: '/admin/guides',
        destination: '/admin/YourServices',
        permanent: true,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 31536000, // 1 year — safe because Cloudinary URLs are content-addressed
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
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
    ],
  },
};

// Only enable heavy source map processing when an auth token is present.
// On VPS Docker builds (no token), disable source map upload to save memory.
const hasSentryToken = Boolean(process.env.SENTRY_AUTH_TOKEN);

const sentryConfig = withSentryConfig(nextConfig, {
  org: "university-of-moratuwa-44",
  project: "javascript-nextjs",

  // Suppress build output except in CI where SENTRY_AUTH_TOKEN is set
  silent: !hasSentryToken,

  // Upload source maps only when auth token is available
  widenClientFileUpload: hasSentryToken,

  // Skip source map generation entirely when not uploading (saves ~300 MB build RAM)
  disableServerWebpackPlugin: !hasSentryToken,
  disableClientWebpackPlugin: !hasSentryToken,

  // Hides Sentry source maps from browser devtools
  hideSourceMaps: true,

  webpack: {
    treeshake: {
      removeDebugLogging: true,
    },
    automaticVercelMonitors: false,
  },
});

// In local/dev environments, skip Sentry's Next.js webpack wrapping to avoid
// deprecated config file entrypoint resolution and keep startup noise-free.
const shouldUseSentryWrapper = process.env.NODE_ENV === 'production' || hasSentryToken;

export default shouldUseSentryWrapper ? sentryConfig : nextConfig;
