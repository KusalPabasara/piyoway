'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';

interface BotGateProps {
  /** Children are rendered only after the visitor has been verified as human. */
  children: React.ReactNode;
  /**
   * A change in this key re-triggers the Turnstile challenge.
   * Pass a value that changes when a new "session" starts (e.g. a new search).
   */
  challengeKey?: string | number;
}

/**
 * BotGate
 *
 * Wraps content that should only be visible to human visitors.
 * Renders an invisible Cloudflare Turnstile widget; children are revealed
 * only after the widget successfully verifies the visitor.
 *
 * – On initial page load: shows a brief "Checking…" screen.
 * – If NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set (local dev), content is
 *   rendered immediately — development is never blocked.
 * – On error / timeout: fails open so legitimate users aren't locked out.
 */
export function BotGate({ children, challengeKey }: BotGateProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  // If no site key is configured (local dev / CI), skip the gate entirely.
  if (!siteKey) return <>{children}</>;

  return <BotGateInner siteKey={siteKey} challengeKey={challengeKey}>{children}</BotGateInner>;
}

function BotGateInner({
  siteKey,
  challengeKey,
  children,
}: {
  siteKey: string;
  challengeKey?: string | number;
  children: React.ReactNode;
}) {
  const [verified, setVerified] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  // If challenge key changes, reset verification so it re-runs.
  const prevKeyRef = useRef(challengeKey);

  useEffect(() => {
    if (prevKeyRef.current !== challengeKey) {
      prevKeyRef.current = challengeKey;
      setVerified(false);
      setTimedOut(false);
    }
  }, [challengeKey]);

  // Fail-open after 8 seconds — don't lock out users in poor-network conditions.
  useEffect(() => {
    if (verified) return;
    const id = setTimeout(() => setTimedOut(true), 8_000);
    return () => clearTimeout(id);
  }, [verified, challengeKey]);

  const handleSuccess = (_token: string) => setVerified(true);
  // On error/expiry also fail open — better to let through than to break the site.
  const handleError = () => setTimedOut(true);
  const handleExpire = () => setTimedOut(true);

  if (verified || timedOut) return <>{children}</>;

  return (
    <>
      {/* Hidden widget — renders invisible Cloudflare challenge */}
      <Turnstile
        siteKey={siteKey}
        options={{ appearance: 'interaction-only', execution: 'render', size: 'invisible' }}
        onSuccess={handleSuccess}
        onError={handleError}
        onExpire={handleExpire}
        style={{ position: 'absolute', visibility: 'hidden' }}
      />

      {/* Loading overlay shown while challenge runs */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-base-content/60 select-none">
        <span className="loading loading-spinner loading-md" />
        <p className="text-sm font-medium tracking-wide">Verifying your browser…</p>
      </div>
    </>
  );
}
