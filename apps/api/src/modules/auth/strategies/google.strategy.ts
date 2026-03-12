import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, VerifyCallback, Profile } from "passport-google-oauth20";

export type GoogleProfile = {
  provider: "google";
  providerId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  accessToken?: string;
  refreshToken?: string;
};

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") implements OnModuleInit {
  private readonly logger = new Logger(GoogleStrategy.name);

  constructor() {
    const clientID = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const callbackURL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:4000/api/v1/auth/google/callback";

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ["email", "profile"],
    });

    // Log configuration (without secrets)
    console.log("[GoogleStrategy] Initializing with config:");
    console.log(`  - Client ID: ${clientID ? `${clientID.substring(0, 20)}...` : "NOT SET"}`);
    console.log(`  - Client Secret: ${clientSecret ? "SET (hidden)" : "NOT SET"}`);
    console.log(`  - Callback URL: ${callbackURL}`);
  }

  onModuleInit() {
    // Validate configuration on startup
    const missingVars: string[] = [];

    if (!process.env.GOOGLE_CLIENT_ID) {
      missingVars.push("GOOGLE_CLIENT_ID");
    }
    if (!process.env.GOOGLE_CLIENT_SECRET) {
      missingVars.push("GOOGLE_CLIENT_SECRET");
    }

    if (missingVars.length > 0) {
      this.logger.warn(`⚠️  Missing Google OAuth environment variables: ${missingVars.join(", ")}`);
      this.logger.warn("   Google OAuth will NOT work until these are configured in .env file");
    } else {
      this.logger.log("✅ Google OAuth configured successfully");
    }
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback
  ): Promise<void> {
    this.logger.log(`[Google OAuth] Validating user: ${profile.displayName} (${profile.id})`);

    try {
      const { id, emails, displayName, photos } = profile;

      if (!emails || emails.length === 0) {
        this.logger.error("[Google OAuth] No email found in profile");
        return done(new Error("No email found in Google profile. Please ensure your Google account has an email."), false);
      }

      const user: GoogleProfile = {
        provider: "google",
        providerId: id,
        email: emails[0].value,
        name: displayName || "",
        avatarUrl: photos && photos.length > 0 ? photos[0].value : undefined,
        accessToken,
        refreshToken,
      };

      this.logger.log(`[Google OAuth] User validated successfully: ${user.email}`);
      done(null, user);
    } catch (error) {
      this.logger.error(`[Google OAuth] Validation error: ${error}`);
      done(error as Error, false);
    }
  }
}
