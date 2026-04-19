import { Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import * as bcrypt from "bcrypt";
import { randomInt } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";

/**
 * Generates, stores (hashed), and verifies 6-digit OTP codes for admin 2FA.
 * Sends the code to the fixed admin notification address (ADMIN_OTP_EMAIL env var,
 * defaults to piyoway@gmail.com) via Gmail SMTP using an App Password.
 *
 * Required env vars:
 *   GMAIL_USER               – the Gmail address that sends (e.g. piyoway@gmail.com)
 *   GMAIL_APP_PASSWORD       – 16-char App Password from Google Account > Security > 2-Step
 *   ADMIN_OTP_EMAIL          – destination address (defaults to GMAIL_USER)
 *   ADMIN_OTP_TERMINAL_ONLY  – when "true" in non-production, logs OTP to terminal and skips email
 */
@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  private readonly OTP_TTL_MINUTES = 10;

  private readonly transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      // App Passwords are sometimes stored with spaces (display format) — strip them
      pass: (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s/g, ""),
    },
  });

  constructor(private readonly prisma: PrismaService) { }

  /**
   * Generate a 6-digit OTP, hash it, store in DB, email it.
   * Any previous unused codes for this user are invalidated first.
   */
  async sendOtp(userId: string, userEmail: string): Promise<void> {
    const code = String(randomInt(100000, 999999));
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + this.OTP_TTL_MINUTES * 60 * 1000);

    // Invalidate any pending codes for this user
    await this.prisma.adminOtpCode.updateMany({
      where: { userId, usedAt: null, expiresAt: { gt: new Date() } },
      data: { expiresAt: new Date() }, // expire them immediately
    });

    await this.prisma.adminOtpCode.create({
      data: { userId, codeHash, expiresAt },
    });

    const destination = process.env.ADMIN_OTP_EMAIL || process.env.GMAIL_USER || "piyoway@gmail.com";
    const terminalOnly = process.env.NODE_ENV !== "production" && process.env.ADMIN_OTP_TERMINAL_ONLY === "true";

    if (terminalOnly) {
      // Local dev: keep OTP verification flow, but surface the code in terminal instead of sending email.
      this.logger.warn(`[OTP][DEV] Terminal mode enabled — OTP code for ${userEmail}: ${code}`);
      return;
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      // Dev/CI fallback when email creds are missing
      this.logger.warn(`[OTP] GMAIL_USER/GMAIL_APP_PASSWORD not set — OTP code for ${userEmail}: ${code}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: `"Piyoway Security" <${process.env.GMAIL_USER}>`,
        to: destination,
        subject: "Piyoway Admin Login OTP",
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:auto;">
            <h2 style="color:#14b8a6;">Piyoway Admin — Login Verification</h2>
            <p>A login attempt was made for <strong>${userEmail}</strong>.</p>
            <p>Your one-time verification code is:</p>
            <div style="font-size:2.5rem;font-weight:bold;letter-spacing:0.4rem;
                        text-align:center;padding:24px;background:#f0fdf4;
                        border-radius:8px;color:#0f766e;margin:16px 0;">
              ${code}
            </div>
            <p style="color:#6b7280;font-size:0.875rem;">
              This code expires in ${this.OTP_TTL_MINUTES} minutes.<br>
              If you did not attempt to log in, change your admin password immediately.
            </p>
          </div>
        `,
      });
      this.logger.log(`[OTP] Code sent to ${destination} for user ${userEmail}`);
    } catch (emailErr) {
      // Email delivery failed — log the code server-side so admins can still log in
      // via the server logs while the SMTP issue is resolved.
      this.logger.error(`[OTP] Failed to send email to ${destination}: ${(emailErr as Error).message}`);
      this.logger.warn(`[OTP] Fallback — OTP code for ${userEmail}: ${code}`);
    }
  }

  /**
   * Verify a code. Returns true and marks used if valid; false otherwise.
   */
  async verifyOtp(userId: string, code: string): Promise<boolean> {
    const records = await this.prisma.adminOtpCode.findMany({
      where: {
        userId,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    for (const record of records) {
      const match = await bcrypt.compare(code, record.codeHash);
      if (match) {
        await this.prisma.adminOtpCode.update({
          where: { id: record.id },
          data: { usedAt: new Date() },
        });
        return true;
      }
    }

    return false;
  }
}
