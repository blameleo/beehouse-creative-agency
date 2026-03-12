import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, type Profile, type VerifyCallback } from "passport-google-oauth20";

import { env } from "../../../config/env";
import type { GoogleIdentityProfile } from "../auth.types";

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {
  constructor() {
    super({
      clientID: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${env.API_BASE_URL}/v1/auth/google/callback`,
      scope: ["openid", "profile", "email"],
    });
  }

  validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    void accessToken;
    void refreshToken;

    const primaryEmail = profile.emails?.find((item) => item.verified)?.value ?? profile.emails?.[0]?.value;
    if (!primaryEmail) {
      return done(new UnauthorizedException("Google did not return an email address."));
    }

    const payload: GoogleIdentityProfile = {
      providerAccountId: profile.id,
      email: primaryEmail,
      fullName: profile.displayName || undefined,
      avatarUrl: profile.photos?.[0]?.value,
    };

    return done(null, payload);
  }
}
