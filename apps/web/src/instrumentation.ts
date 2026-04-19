import * as Sentry from "@sentry/nextjs";

function scrubHeaders(event: Sentry.ErrorEvent): Sentry.ErrorEvent {
    if (event.request?.headers) {
        delete (event.request.headers as Record<string, unknown>)["Authorization"];
        delete (event.request.headers as Record<string, unknown>)["authorization"];
        delete (event.request.headers as Record<string, unknown>)["cookie"];
    }
    return event;
}

export function register(): void {
    const enabled = !!process.env.NEXT_PUBLIC_SENTRY_DSN;
    const tracesSampleRate = process.env.NODE_ENV === "production" ? 0.2 : 1.0;

    if (process.env.NEXT_RUNTIME === "nodejs") {
        Sentry.init({
            dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
            environment: process.env.NODE_ENV,
            tracesSampleRate,
            enabled,
            beforeSend: scrubHeaders,
        });
        return;
    }

    if (process.env.NEXT_RUNTIME === "edge") {
        Sentry.init({
            dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
            environment: process.env.NODE_ENV,
            tracesSampleRate,
            enabled,
            beforeSend: scrubHeaders,
        });
    }
}
