"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-100">
      <div className="text-center max-w-md px-6">
        <h2 className="text-2xl font-bold text-base-content mb-2">
          Something went wrong
        </h2>
        <p className="text-base-content/60 mb-6">
          An unexpected error occurred. Our team has been notified.
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn btn-primary btn-sm">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost btn-sm">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
