import { ExceptionFilter, Catch, ArgumentsHost, UnauthorizedException, Logger } from "@nestjs/common";
import { Response } from "express";

@Catch(UnauthorizedException)
export class OAuthExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(OAuthExceptionFilter.name);

  catch(exception: UnauthorizedException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    // Only handle OAuth callback routes
    if (request.url.includes("/auth/google/callback") || request.url.includes("/auth/facebook/callback")) {
      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
      const errorMessage = exception.message || "Authentication failed";

      this.logger.error(`[OAuth] Redirecting to frontend with error: ${errorMessage}`);

      return response.redirect(
        `${frontendUrl}/login?error=oauth_failed&message=${encodeURIComponent(errorMessage)}`
      );
    }

    // For non-OAuth routes, return standard error response
    response.status(401).json({
      statusCode: 401,
      message: exception.message,
      error: "Unauthorized",
    });
  }
}
