import { Injectable, ExecutionContext, UnauthorizedException, Logger } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class GoogleAuthGuard extends AuthGuard("google") {
  private readonly logger = new Logger(GoogleAuthGuard.name);

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    // Only log for initial OAuth request, not callback
    if (!request.query?.code) {
      this.logger.log("[Google OAuth] Initiating OAuth flow");
    }

    return super.canActivate(context);
  }

  getAuthenticateOptions() {
    // Disable passport session serialization — we use JWT, not sessions.
    return { session: false };
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser | false,
    _info: unknown,
    context: ExecutionContext
  ): TUser {
    const request = context.switchToHttp().getRequest();

    // Check for error from Google in URL
    if (request.query?.error) {
      const errorDesc = request.query.error_description || request.query.error;
      this.logger.error(`[Google OAuth] Google error: ${errorDesc}`);
      throw new UnauthorizedException(errorDesc);
    }

    // Handle passport errors
    if (err) {
      this.logger.error(`[Google OAuth] Auth error: ${err.message}`);
      throw new UnauthorizedException(err.message);
    }

    // User must exist after successful callback
    if (!user) {
      this.logger.error("[Google OAuth] No user data received");
      throw new UnauthorizedException("Failed to authenticate with Google");
    }

    this.logger.log("[Google OAuth] Authentication successful");
    return user;
  }
}
