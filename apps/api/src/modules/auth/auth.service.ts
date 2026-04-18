import { ConflictException, Injectable, Logger, UnauthorizedException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User, UserRole, OAuthProvider } from "@prisma/client";
import * as bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { VerifyOtpDto } from "./dto/verify-otp.dto";
import { GoogleProfile } from "./strategies/google.strategy";
import { FacebookProfile } from "./strategies/facebook.strategy";
import { TurnstileService } from "../../common/services/turnstile.service";
import { OtpService } from "../../common/services/otp.service";

type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
  country?: string;
};

type OAuthProfileInput = GoogleProfile | FacebookProfile;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  /**
   * Short-lived JWT that carries only the userId for the OTP step.
   * Does NOT grant API access — used solely to bind the verify-otp call
   * to the login session without exposing the userId in plain text.
   */
  private readonly OTP_SESSION_SECRET =
    (process.env.JWT_ACCESS_SECRET || "otp-secret") + "-otp";

  private isAdminOtpBypassEnabled(): boolean {
    return process.env.NODE_ENV !== "production" && process.env.ADMIN_OTP_BYPASS === "true";
  }

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly turnstile: TurnstileService,
    private readonly otpService: OtpService
  ) { }

  async register(dto: RegisterDto, ip?: string) {
    const tokenOk = await this.turnstile.verify(dto.cfTurnstileToken, ip);
    if (!tokenOk) throw new ForbiddenException("Bot check failed. Please try again.");

    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        profile: {
          create: {
            fullName: dto.name,
            country: dto.country || null,
          }
        }
      }
    });

    return this.createAuthResponse(user);
  }

  async registerAdmin(dto: RegisterDto, creatorId?: string) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: UserRole.ADMIN,
        profile: {
          create: {
            fullName: dto.name,
            country: dto.country || null,
          }
        }
      }
    });

    this.logger.log(`[Auth] ADMIN created: ${dto.email} by SUPERADMIN: ${creatorId}`);
    return this.createAuthResponse(user);
  }

  async login(dto: LoginDto, ip?: string) {
    const tokenOk = await this.turnstile.verify(dto.cfTurnstileToken, ip);
    if (!tokenOk) throw new ForbiddenException("Bot check failed. Please try again.");

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } }
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    // Check if user has a password (might be OAuth-only user)
    if (!user.passwordHash) {
      throw new UnauthorizedException("Please login with Google or Facebook");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    // ADMIN and SUPERADMIN require OTP verification before receiving tokens
    if (user.role === UserRole.ADMIN || user.role === UserRole.SUPERADMIN) {
      if (this.isAdminOtpBypassEnabled()) {
        this.logger.warn(`[Auth] ADMIN OTP bypass enabled for ${user.email} in ${process.env.NODE_ENV || "unknown"} environment`);
        return this.createAuthResponse(user);
      }

      await this.otpService.sendOtp(user.id, user.email);

      // Issue a short-lived (10 min) session token that binds the verify-otp call
      const otpSessionToken = this.jwtService.sign(
        { sub: user.id },
        { secret: this.OTP_SESSION_SECRET, expiresIn: "10m" }
      );

      return { requiresOtp: true, otpSessionToken } as const;
    }

    return this.createAuthResponse(user);
  }

  /**
   * Verify OTP for admin 2FA. Returns full auth response on success.
   */
  async verifyAdminOtp(dto: VerifyOtpDto) {
    let payload: { sub: string };
    try {
      payload = this.jwtService.verify<{ sub: string }>(dto.otpSessionToken, {
        secret: this.OTP_SESSION_SECRET,
      });
    } catch {
      throw new UnauthorizedException("OTP session expired. Please log in again.");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } },
    });

    if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.SUPERADMIN)) {
      throw new ForbiddenException("Not authorised for admin OTP verification.");
    }

    const valid = await this.otpService.verifyOtp(user.id, dto.code);
    if (!valid) {
      throw new BadRequestException("Invalid or expired OTP code.");
    }

    return this.createAuthResponse(user);
  }

  /**
   * OAuth authentication - creates or links user account
   */
  async oauthLogin(profile: OAuthProfileInput) {
    const provider = profile.provider === "google" ? OAuthProvider.GOOGLE : OAuthProvider.FACEBOOK;

    // Check if OAuth account already exists
    const existingOAuthAccount = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerId: {
          provider,
          providerId: profile.providerId,
        },
      },
      include: {
        user: {
          include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } }
        }
      }
    });

    if (existingOAuthAccount) {
      // User already has this OAuth account linked - update tokens and login
      await this.prisma.oAuthAccount.update({
        where: { id: existingOAuthAccount.id },
        data: {
          accessToken: profile.accessToken || null,
          refreshToken: "refreshToken" in profile ? profile.refreshToken || null : null,
          updatedAt: new Date(),
        }
      });

      return this.createAuthResponse(existingOAuthAccount.user);
    }

    // Check if a user exists with the same email
    const existingUser = profile.email
      ? await this.prisma.user.findUnique({
        where: { email: profile.email },
        include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } }
      })
      : null;

    if (existingUser) {
      // Link OAuth account to existing user
      await this.prisma.oAuthAccount.create({
        data: {
          userId: existingUser.id,
          provider,
          providerId: profile.providerId,
          email: profile.email,
          name: profile.name,
          avatarUrl: profile.avatarUrl || null,
          accessToken: profile.accessToken || null,
          refreshToken: "refreshToken" in profile ? profile.refreshToken || null : null,
        }
      });

      return this.createAuthResponse(existingUser);
    }

    // Create new user with OAuth account
    const user = await this.prisma.user.create({
      data: {
        email: profile.email,
        passwordHash: null, // OAuth users don't have password
        profile: {
          create: {
            fullName: profile.name,
            country: null,
          }
        },
        oauthAccounts: {
          create: {
            provider,
            providerId: profile.providerId,
            email: profile.email,
            name: profile.name,
            avatarUrl: profile.avatarUrl || null,
            accessToken: profile.accessToken || null,
            refreshToken: "refreshToken" in profile ? profile.refreshToken || null : null,
          }
        }
      },
      include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } }
    });

    return this.createAuthResponse(user);
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.getRefreshSecret()
      });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const tokens = await this.prisma.refreshToken.findMany({
      where: {
        userId: payload.sub,
        revokedAt: null,
        expiresAt: {
          gt: new Date()
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const tokenRecord = await this.findMatchingRefreshToken(tokens, refreshToken);
    if (!tokenRecord) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revokedAt: new Date() }
    });

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true, oauthAccounts: { select: { avatarUrl: true }, take: 1 } }
    });
    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return this.createAuthResponse(user);
  }

  private async createAuthResponse(user: User & { profile?: { fullName?: string | null; country?: string | null; themePreference?: string | null; profilePhotoUrl?: string | null } | null; oauthAccounts?: { avatarUrl?: string | null }[] }) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      ...(user.profile?.country && { country: user.profile.country })
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.getAccessSecret(),
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m"
    });

    const refreshTokenJti = randomBytes(16).toString("hex");
    const refreshToken = this.jwtService.sign(
      {
        ...payload,
        jti: refreshTokenJti
      },
      {
        secret: this.getRefreshSecret(),
        expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d"
      }
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const refreshExpiresAt = this.getTokenExpiryDate(process.env.JWT_REFRESH_EXPIRES_IN || "7d");

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt: refreshExpiresAt
      }
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        country: user.profile?.country || null,
        name: user.profile?.fullName || null,
        themePreference: user.profile?.themePreference || null,
        avatarUrl: user.profile?.profilePhotoUrl || user.oauthAccounts?.[0]?.avatarUrl || null,
      },
      accessToken,
      refreshToken
    };
  }

  private getTokenExpiryDate(input: string): Date {
    const now = new Date();
    const match = input.match(/^(\d+)([smhd])$/);

    if (!match) {
      now.setDate(now.getDate() + 7);
      return now;
    }

    const amount = Number(match[1]);
    const unit = match[2];

    const unitMap: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000
    };

    return new Date(Date.now() + amount * unitMap[unit]);
  }

  private async findMatchingRefreshToken(
    tokens: { id: string; tokenHash: string }[],
    refreshToken: string
  ) {
    for (const token of tokens) {
      const isMatch = await bcrypt.compare(refreshToken, token.tokenHash);
      if (isMatch) {
        return token;
      }
    }

    return null;
  }

  private getAccessSecret(): string {
    return process.env.JWT_ACCESS_SECRET || "change-me-access-secret";
  }

  private getRefreshSecret(): string {
    return process.env.JWT_REFRESH_SECRET || "change-me-refresh-secret";
  }
}
