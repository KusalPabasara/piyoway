import { Injectable, NestMiddleware, Logger } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

/**
 * Bot Protection Middleware
 *
 * Defends against scrapers and malicious bots at the application layer.
 *
 * NOTE: Cloudflare's Security Level and automated botnet protection handle
 * IP-based threat scoring at the edge (cf-threat-score is deprecated as of
 * Q1 2026 — https://blog.cloudflare.com/enhanced-security-and-simplified-controls-with-automated-botnet-protection/).
 * This middleware adds a User-Agent denylist as a second layer for traffic
 * that bypasses Cloudflare (e.g. direct-to-origin requests).
 *
 * cf-bot-score (Cloudflare Bot Management, Pro/Business plans) is still
 * checked when present — lower score = more bot-like.
 */
@Injectable()
export class BotProtectionMiddleware implements NestMiddleware {
  private readonly logger = new Logger(BotProtectionMiddleware.name);

  /** Bot score threshold — lower = more bot-like. Block if below this value */
  private readonly BOT_SCORE_THRESHOLD = 10;

  /** Patterns that identify known scrapers / headless browsers */
  private readonly BOT_UA_PATTERNS = [
    /python-requests/i,
    /scrapy/i,
    /wget/i,
    /curl\/\d/i,
    /libwww-perl/i,
    /go-http-client/i,
    /java\//i,
    /httpclient/i,
    /okhttp/i,
    /axios\/\d/i,          // programmatic axios (not browser bundle)
    /node-fetch/i,
    /puppeteer/i,
    /playwright/i,
    /selenium/i,
    /phantomjs/i,
    /headlesschrome/i,
    /headless/i,
    /bot\b/i,
    /crawler/i,
    /spider/i,
    /\bscan\b/i,
  ];

  use(req: Request, res: Response, next: NextFunction): void {
    // ── 1. Cloudflare bot score (Pro/Business plans only) ───────────────────
    // cf-threat-score is deprecated (removed Q1 2026). cf-bot-score is still
    // active on Pro/Business plans — lower score means more bot-like behaviour.
    const rawBot = req.headers["cf-bot-score"];
    if (rawBot) {
      const botScore = parseInt(rawBot as string, 10);
      if (!isNaN(botScore) && botScore < this.BOT_SCORE_THRESHOLD) {
        this.logger.warn(
          `Bot blocked — cf-bot-score ${botScore} < ${this.BOT_SCORE_THRESHOLD} | IP: ${req.headers["cf-connecting-ip"] ?? req.ip} | Path: ${req.path}`
        );
        res.status(403).json({
          success: false,
          error: { code: "BOT_DETECTED", message: "Access denied." },
        });
        return;
      }
    }

    // ── 2. User-Agent denylist ──────────────────────────────────────────────
    const ua = (req.headers["user-agent"] ?? "") as string;
    if (!ua || this.BOT_UA_PATTERNS.some((p) => p.test(ua))) {
      this.logger.warn(
        `Bot blocked — suspicious UA: "${ua.substring(0, 80)}" | IP: ${req.headers["cf-connecting-ip"] ?? req.ip} | Path: ${req.path}`
      );
      res.status(403).json({
        success: false,
        error: { code: "BOT_DETECTED", message: "Access denied." },
      });
      return;
    }

    next();
  }
}
