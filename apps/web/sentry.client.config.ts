import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,

  // Capture 20% of transactions for performance monitoring
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

  // Record 10% of sessions; always record when an error occurs
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: false,
      blockAllMedia: false,
    }),
  ],

  // Silence noisy third-party warnings in Sentry
  ignoreErrors: [
    "THREE.THREE.Clock",
    "ResizeObserver loop limit exceeded",
    "Non-Error promise rejection captured",
    /^Network Error/,
    /^Request failed with status code 401/,
  ],

  // Only send events when DSN is configured (prevents noise in local dev)
  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,

  beforeSend(event) {
    // Strip auth tokens from request headers before sending
    if (event.request?.headers) {
      delete (event.request.headers as Record<string, unknown>)["Authorization"];
      delete (event.request.headers as Record<string, unknown>)["authorization"];
    }
    return event;
  },
});
