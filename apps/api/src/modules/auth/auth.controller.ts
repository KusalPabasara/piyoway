import { Body, Controller, Get, Post, Request, Response, UseGuards, UseFilters, Logger, Ip } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Response as ExpressResponse, Request as ExpressRequest } from "express";
import { UserRole } from "@prisma/client";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CacheControl } from "../../common/decorators/cache-control.decorator";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { RefreshDto } from "./dto/refresh.dto";
import { RegisterDto } from "./dto/register.dto";
import { VerifyOtpDto } from "./dto/verify-otp.dto";
import { GoogleAuthGuard } from "./guards/google-auth.guard";
import { FacebookAuthGuard } from "./guards/facebook-auth.guard";
import { OAuthExceptionFilter } from "./filters/oauth-exception.filter";
import { GoogleProfile } from "./strategies/google.strategy";
import { FacebookProfile } from "./strategies/facebook.strategy";

@Controller("auth")
@CacheControl("private, no-cache, no-store")
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) { }

  @Post("register")
  @Throttle({ auth: { limit: 5, ttl: 60_000 } })
  register(@Body() dto: RegisterDto, @Ip() ip: string) {
    return this.authService.register(dto, ip);
  }

  @Post("login")
  @Throttle({ auth: { limit: 10, ttl: 60_000 } })
  login(@Body() dto: LoginDto, @Ip() ip: string) {
    return this.authService.login(dto, ip);
  }

  @Post("verify-otp")
  @Throttle({ auth: { limit: 10, ttl: 60_000 } })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyAdminOtp(dto);
  }

  @Post("refresh")
  @Throttle({ auth: { limit: 30, ttl: 60_000 } })
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post("register-admin")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERADMIN)
  registerAdmin(@Body() dto: RegisterDto, @Request() req: ExpressRequest & { user?: { id: string } }) {
    return this.authService.registerAdmin(dto, req.user?.id);
  }

  // ============================================================================
  // OAuth Debug Endpoint
  // ============================================================================

  @Get("oauth/debug")
  oauthDebug() {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL || "http://localhost:4000/api/v1/auth/google/callback";
    const facebookAppId = process.env.FACEBOOK_APP_ID;
    const facebookAppSecret = process.env.FACEBOOK_APP_SECRET;
    const facebookCallbackUrl = process.env.FACEBOOK_CALLBACK_URL || "http://localhost:4000/api/v1/auth/facebook/callback";
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    return {
      google: {
        clientId: googleClientId ? `${googleClientId.substring(0, 20)}...` : "NOT SET",
        clientSecret: googleClientSecret ? "SET" : "NOT SET",
        callbackUrl: googleCallbackUrl,
        configured: !!(googleClientId && googleClientSecret),
      },
      facebook: {
        appId: facebookAppId ? `${facebookAppId.substring(0, 10)}...` : "NOT SET",
        appSecret: facebookAppSecret ? "SET" : "NOT SET",
        callbackUrl: facebookCallbackUrl,
        configured: !!(facebookAppId && facebookAppSecret),
      },
      frontendUrl,
    };
  }

  // ============================================================================
  // OAuth Providers Status (public endpoint for frontend)
  // ============================================================================

  @Get("oauth/providers")
  oauthProviders() {
    const googleConfigured = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    const facebookConfigured = !!(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET);

    return {
      google: googleConfigured,
      facebook: facebookConfigured,
    };
  }

  // ============================================================================
  // Google OAuth - Initiate
  // ============================================================================

  @Get("google")
  @UseGuards(GoogleAuthGuard)
  googleAuth() {
    this.logger.log("[Google OAuth] Redirecting to Google...");
  }

  // ============================================================================
  // Google OAuth - Callback (uses guard to get user, then handles response)
  // ============================================================================

  @Get("google/callback")
  @UseGuards(GoogleAuthGuard)
  @UseFilters(OAuthExceptionFilter)
  @CacheControl("no-store") // Disable caching for OAuth callbacks
  async googleAuthCallback(
    @Request() req: ExpressRequest & { user?: GoogleProfile },
    @Response({ passthrough: false }) res: ExpressResponse
  ): Promise<void> {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    this.logger.log("[Google OAuth] Callback received");

    // Guard should have attached user to request
    if (!req.user) {
      this.logger.error("[Google OAuth] No user in request after guard");
      res.redirect(`${frontendUrl}/login?error=oauth_failed&message=${encodeURIComponent("Authentication failed")}`);
      return;
    }

    this.logger.log(`[Google OAuth] User from guard: ${req.user.email}`);

    try {
      const authResponse = await this.authService.oauthLogin(req.user);
      this.logger.log(`[Google OAuth] Login successful: ${authResponse.user.email}`);

      const params = new URLSearchParams({
        accessToken: authResponse.accessToken,
        refreshToken: authResponse.refreshToken,
        user: JSON.stringify(authResponse.user),
      });

      res.redirect(`${frontendUrl}/oauth/callback?${params.toString()}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Login failed";
      this.logger.error(`[Google OAuth] Error: ${errorMessage}`);
      res.redirect(`${frontendUrl}/login?error=oauth_failed&message=${encodeURIComponent(errorMessage)}`);
    }
  }

  // ============================================================================
  // Facebook OAuth
  // ============================================================================

  @Get("facebook")
  @UseGuards(FacebookAuthGuard)
  facebookAuth() {
    this.logger.log("[Facebook OAuth] Redirecting to Facebook...");
  }

  @Get("facebook/callback")
  @UseGuards(FacebookAuthGuard)
  @UseFilters(OAuthExceptionFilter)
  @CacheControl("no-store") // Disable caching for OAuth callbacks
  async facebookAuthCallback(
    @Request() req: ExpressRequest & { user?: FacebookProfile },
    @Response({ passthrough: false }) res: ExpressResponse
  ): Promise<void> {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    this.logger.log("[Facebook OAuth] Callback received");

    if (!req.user) {
      this.logger.error("[Facebook OAuth] No user in request after guard");
      res.redirect(`${frontendUrl}/login?error=oauth_failed&message=${encodeURIComponent("Authentication failed")}`);
      return;
    }

    this.logger.log(`[Facebook OAuth] User from guard: ${req.user.email}`);

    try {
      const authResponse = await this.authService.oauthLogin(req.user);
      this.logger.log(`[Facebook OAuth] Login successful: ${authResponse.user.email}`);

      const params = new URLSearchParams({
        accessToken: authResponse.accessToken,
        refreshToken: authResponse.refreshToken,
        user: JSON.stringify(authResponse.user),
      });

      res.redirect(`${frontendUrl}/oauth/callback?${params.toString()}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Login failed";
      this.logger.error(`[Facebook OAuth] Error: ${errorMessage}`);
      res.redirect(`${frontendUrl}/login?error=oauth_failed&message=${encodeURIComponent(errorMessage)}`);
    }
  }
}
