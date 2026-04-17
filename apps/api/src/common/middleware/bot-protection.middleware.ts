import { Injectable, NestMiddleware, Logger } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

/**
 * Bot Protection Middleware
 *
 * Two-layer defence against scrapers and malicious bots:
 *
 * 1. Cloudflare header checks — when traffic is proxied through Cloudflare the
 *    edge injects `cf-threat-score` (0–100, higher = more threatening) and
 *    `cf-bot-score` (1–99, lower = more likely a bot) into every request.
 *    Requests with a high threat score or very low bot score are blocked.
 *
 * 2. User-Agent denylist — catches headless/scraper UA strings that bypass CF
 *    (e.g., direct-to-origin traffic that somehow reaches the server).
 *
 * Note: Cloudflare Bot Management scores are only present on Pro/Business plans.
 * cf-threat-score is available on all plans including free.
 */
@Injectable()
export class BotProtectionMiddleware implements NestMiddleware {
  private readonly logger = new Logger(BotProtectionMiddleware.name);

  /** Threat score threshold — Cloudflare scores 0–100, >30 is suspicious */
  private readonly THREAT_SCORE_THRESHOLD = 30;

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
    // ── 1. Cloudflare threat score ──────────────────────────────────────────
    const rawThreat = req.headers["cf-threat-score"];
    if (rawThreat) {
      const score = parseInt(rawThreat as string, 10);
      if (!isNaN(score) && score > this.THREAT_SCORE_THRESHOLD) {
        this.logger.warn(
          `Bot blocked — cf-threat-score ${score} > ${this.THREAT_SCORE_THRESHOLD} | IP: ${req.headers["cf-connecting-ip"] ?? req.ip} | Path: ${req.path}`
        );
        res.status(403).json({
          success: false,
          error: { code: "BOT_DETECTED", message: "Access denied." },
        });
        return;
      }
    }

    // ── 2. Cloudflare bot score (Pro/Business plans) ────────────────────────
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

    // ── 3. User-Agent denylist ──────────────────────────────────────────────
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
