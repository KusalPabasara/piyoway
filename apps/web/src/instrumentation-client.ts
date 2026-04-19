import * as Sentry from "@sentry/nextjs";

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,

    // Capture 20% of transactions in production, full capture in development.
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0,

    // Record a small sample of replays, and always on errors.
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    integrations: [
        Sentry.replayIntegration({
            maskAllText: false,
            blockAllMedia: false,
        }),
    ],

    // Reduce noisy low-value client-side events.
    ignoreErrors: [
        "THREE.THREE.Clock",
        "ResizeObserver loop limit exceeded",
        "Non-Error promise rejection captured",
        /^Network Error/,
        /^Request failed with status code 401/,
    ],

    enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,

    beforeSend(event) {
        if (event.request?.headers) {
            delete (event.request.headers as Record<string, unknown>)["Authorization"];
            delete (event.request.headers as Record<string, unknown>)["authorization"];
        }
        return event;
    },
});
