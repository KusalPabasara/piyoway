import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import { ExecutionContext } from "@nestjs/common";

/**
 * Extends the default ThrottlerGuard to extract the real visitor IP from
 * the CF-Connecting-IP header injected by Cloudflare.
 *
 * Without this, rate limiting would key on Cloudflare edge IPs, meaning all
 * visitors through the same Cloudflare PoP share one rate-limit bucket.
 *
 * Fallback chain: CF-Connecting-IP → X-Forwarded-For[0] → req.ip
 */
@Injectable()
export class CfThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    const cfIp = req.headers?.["cf-connecting-ip"];
    if (cfIp) return cfIp as string;

    const forwarded = req.headers?.["x-forwarded-for"];
    if (forwarded) {
      const first = (forwarded as string).split(",")[0].trim();
      if (first) return first;
    }

    return req.ip ?? "unknown";
  }

  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    // Never rate-limit internal health checks
    if (req.path === "/api/v1/health") return true;
    return super.shouldSkip(context);
  }
}
