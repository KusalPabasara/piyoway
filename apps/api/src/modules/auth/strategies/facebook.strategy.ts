import { Injectable } from "@nestjs/common";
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
export class FacebookStrategy extends PassportStrategy(Strategy, "facebook") {
  constructor() {
    super({
      clientID: process.env.FACEBOOK_APP_ID || "",
      clientSecret: process.env.FACEBOOK_APP_SECRET || "",
      callbackURL: process.env.FACEBOOK_CALLBACK_URL || "http://localhost:4000/api/v1/auth/facebook/callback",
      scope: ["email"],
      profileFields: ["id", "emails", "name", "displayName", "photos"],
    });
  }

  async validate(
    accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: (error: Error | null, user?: FacebookProfile) => void
  ): Promise<void> {
    const { id, emails, displayName, photos } = profile;

    const user: FacebookProfile = {
      provider: "facebook",
      providerId: id,
      email: emails && emails.length > 0 ? emails[0].value : "",
      name: displayName || "",
      avatarUrl: photos && photos.length > 0 ? photos[0].value : undefined,
      accessToken,
    };

    done(null, user);
  }
}
