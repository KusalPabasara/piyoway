import * as Sentry from "@sentry/nextjs";

const isDev = process.env.NODE_ENV === "development";

/**
 * Application-level logger.
 *
 * In production:  forwards to Sentry (no console output).
 * In development: also prints to console so engineers can see errors locally.
 */
export const logger = {
  error(err: unknown, context?: Record<string, unknown>): void {
    if (isDev) {
      // eslint-disable-next-line no-console
      console.error(err, context ?? "");
    }

    Sentry.withScope((scope) => {
      if (context) {
        scope.setContext("extra", context);
      }
      if (err instanceof Error) {
        Sentry.captureException(err);
      } else {
        Sentry.captureException(new Error(String(err)));
      }
    });
  },

  warn(message: string, context?: Record<string, unknown>): void {
    if (isDev) {
      // eslint-disable-next-line no-console
      console.warn(message, context ?? "");
    }

    Sentry.withScope((scope) => {
      if (context) {
        scope.setContext("extra", context);
      }
      Sentry.captureMessage(message, "warning");
    });
  },
};
