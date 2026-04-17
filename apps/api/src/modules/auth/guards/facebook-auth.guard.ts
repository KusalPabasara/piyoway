import { Injectable, ExecutionContext, UnauthorizedException, Logger } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class FacebookAuthGuard extends AuthGuard("facebook") {
  private readonly logger = new Logger(FacebookAuthGuard.name);

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    this.logger.log(`[Facebook OAuth] Guard activated for: ${request.url}`);
    return super.canActivate(context);
  }

  getAuthenticateOptions() {
    // Disable passport session serialization — we use JWT, not sessions.
    // Without this, passport-oauth2 may throw on some mobile browsers
    // that have stricter cookie handling.
    return { session: false };
  }

  handleRequest<TUser = unknown>(
    err: Error | null,
    user: TUser | false,
    info: unknown,
    context: ExecutionContext
  ): TUser {
    const request = context.switchToHttp().getRequest();

    if (err) {
      this.logger.error(`[Facebook OAuth] Guard error: ${err.message}`);
      throw err;
    }

    if (info) {
      this.logger.log(`[Facebook OAuth] Passport info: ${JSON.stringify(info)}`);
    }

    if (request.query?.error) {
      this.logger.error(`[Facebook OAuth] Facebook returned error: ${request.query.error}`);
      throw new UnauthorizedException(request.query.error_description || request.query.error);
    }

    if (user) {
      this.logger.log("[Facebook OAuth] Guard: User authenticated successfully");
      return user;
    }

    this.logger.error("[Facebook OAuth] Guard: No user returned");
    throw new UnauthorizedException("Facebook authentication failed");
  }
}
