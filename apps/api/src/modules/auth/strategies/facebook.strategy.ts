import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, Profile } from "passport-facebook";

export type FacebookProfile = {
  provider: "facebook";
  providerId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  accessToken?: string;
};

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, "facebook") implements OnModuleInit {
  private readonly logger = new Logger(FacebookStrategy.name);

  constructor() {
    const clientID = process.env.FACEBOOK_APP_ID || "disabled-facebook-app-id";
    const clientSecret = process.env.FACEBOOK_APP_SECRET || "disabled-facebook-app-secret";
    const callbackURL = process.env.FACEBOOK_CALLBACK_URL || "http://localhost:4000/api/v1/auth/facebook/callback";

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ["email", "public_profile"],
      profileFields: ["id", "email", "first_name", "last_name", "displayName", "picture.type(large)"],
    });
  }

  onModuleInit() {
    const missingVars: string[] = [];

    if (!process.env.FACEBOOK_APP_ID) {
      missingVars.push("FACEBOOK_APP_ID");
    }
    if (!process.env.FACEBOOK_APP_SECRET) {
      missingVars.push("FACEBOOK_APP_SECRET");
    }

    if (missingVars.length > 0) {
      this.logger.warn(`⚠️  Missing Facebook OAuth environment variables: ${missingVars.join(", ")}`);
      this.logger.warn("   Facebook OAuth routes will not be usable until real credentials are configured");
    } else {
      this.logger.log("✅ Facebook OAuth configured successfully");
    }
  }

  async validate(
    accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: (error: Error | null, user?: FacebookProfile) => void
  ): Promise<void> {
    this.logger.log(`[Facebook OAuth] Raw profile: ${JSON.stringify({
      id: profile.id,
      displayName: profile.displayName,
      name: profile.name,
      emails: profile.emails,
      photos: profile.photos,
    })}`);

    const { id, emails, displayName, name, photos } = profile;

    // Build name from parts if displayName is empty
    const fullName = displayName
      || [name?.givenName, name?.familyName].filter(Boolean).join(" ")
      || "";

    const user: FacebookProfile = {
      provider: "facebook",
      providerId: id,
      email: emails && emails.length > 0 ? emails[0].value : "",
      name: fullName,
      avatarUrl: photos && photos.length > 0 ? photos[0].value : undefined,
      accessToken,
    };

    this.logger.log(`[Facebook OAuth] Extracted user: ${user.name} / ${user.email}`);
    done(null, user);
  }
}
