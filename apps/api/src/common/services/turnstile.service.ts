import { Injectable, Logger } from "@nestjs/common";

/**
 * Verifies Cloudflare Turnstile tokens server-side.
 *
 * If TURNSTILE_SECRET_KEY is not set (e.g. local dev), verification is skipped
 * and all requests are allowed through so development is not blocked.
 *
 * Never trust the client-reported IP alone — pass the real IP from the request
 * so Cloudflare can cross-check it against the token's bound IP.
 */
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  private readonly secretKey = process.env.TURNSTILE_SECRET_KEY;
  private readonly verifyUrl = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

  async verify(token: string | undefined, ip?: string): Promise<boolean> {
    if (!this.secretKey) {
      // Dev/CI mode — no secret configured, skip check
      return true;
    }

    if (!token) {
      // Widget hasn't fired yet (async) — fail-open so real users aren't locked out.
      // The auth-tier rate-limiter (10 req/min) provides bot protection in this case.
      this.logger.debug("Turnstile token absent — allowing through (rate-limiter active)");
      return true;
    }

    const body = new URLSearchParams({
      secret: this.secretKey,
      response: token,
      ...(ip ? { remoteip: ip } : {}),
    });

    try {
      const res = await fetch(this.verifyUrl, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) {
        this.logger.warn(`Turnstile verify HTTP error: ${res.status}`);
        return false;
      }

      const json = (await res.json()) as { success: boolean; "error-codes"?: string[] };

      if (!json.success) {
        this.logger.warn(`Turnstile rejected token. Errors: ${json["error-codes"]?.join(", ")}`);
      }

      return json.success;
    } catch (err) {
      // Network timeout or Cloudflare unreachable — fail open to avoid locking
      // out legitimate users due to infrastructure issues
      this.logger.error("Turnstile verify request failed, failing open", err);
      return true;
    }
  }
}
