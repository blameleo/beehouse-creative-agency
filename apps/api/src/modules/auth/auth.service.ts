import {
  Inject,
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { AuthProvider, UserStatus, VerificationTokenPurpose } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { AuthUser, LoginWithEmailInput, RegisterWithEmailInput, VerifyEmailInput } from "@beehouse/contracts";

import { env } from "../../config/env";
import { AuthRepository, type AuthRepositoryUser } from "./auth.repository";
import type {
  GoogleIdentityProfile,
  JwtPayload,
  RequestContext,
  SessionIssueResult,
} from "./auth.types";
import {
  addDays,
  addHours,
  createOpaqueToken,
  decodeGoogleState,
  hashValue,
  normalizeEmail,
} from "./auth.utils";

@Injectable()
export class AuthService {
  constructor(
    @Inject(JwtService)
    private readonly jwtService: JwtService,
    @Inject(AuthRepository)
    private readonly authRepository: AuthRepository,
  ) {}

  async registerWithEmail(input: RegisterWithEmailInput) {
    const email = normalizeEmail(input.email);
    const existingUser = await this.authRepository.findUserByEmail(email);

    if (existingUser) {
      const emailIdentity = existingUser.identities.find((identity) => identity.provider === AuthProvider.EMAIL);

      if (!emailIdentity) {
        throw new ConflictException("An account with this email already exists. Sign in with Google.");
      }

      if (existingUser.emailVerifiedAt) {
        throw new ConflictException("An account with this email already exists. Sign in instead.");
      }

      const verificationToken = createOpaqueToken();
      await this.authRepository.createVerificationToken({
        userId: existingUser.id,
        purpose: VerificationTokenPurpose.EMAIL_VERIFICATION,
        tokenHash: hashValue(verificationToken),
        expiresAt: addHours(new Date(), env.EMAIL_VERIFICATION_TTL_HOURS),
      });

      return {
        message: "Account exists but is not verified. A new verification email should be sent.",
        verificationToken: env.NODE_ENV === "development" ? verificationToken : undefined,
      };
    }

    const verificationToken = createOpaqueToken();
    const passwordHash = await bcrypt.hash(input.password, 12);

    await this.authRepository.createEmailUser({
      email,
      fullName: input.fullName?.trim(),
      userType: input.userType,
      passwordHash,
      verificationTokenHash: hashValue(verificationToken),
      verificationExpiresAt: addHours(new Date(), env.EMAIL_VERIFICATION_TTL_HOURS),
    });

    return {
      message: "Registration successful. Verify your email before logging in.",
      verificationToken: env.NODE_ENV === "development" ? verificationToken : undefined,
    };
  }

  async verifyEmail(input: VerifyEmailInput, context: RequestContext) {
    const tokenRecord = await this.authRepository.findVerificationToken(
      hashValue(input.token),
      VerificationTokenPurpose.EMAIL_VERIFICATION,
    );

    if (!tokenRecord || tokenRecord.usedAt) {
      throw new BadRequestException("This verification link is invalid.");
    }

    if (tokenRecord.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException("This verification link has expired.");
    }

    await this.authRepository.markVerificationTokenUsed(tokenRecord.id);
    const activatedUser = await this.authRepository.activateVerifiedUser(tokenRecord.userId);
    await this.authRepository.updateLastLogin(activatedUser.id);

    return this.issueSession(activatedUser, context);
  }

  async loginWithEmail(input: LoginWithEmailInput, context: RequestContext) {
    const email = normalizeEmail(input.email);
    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const emailIdentity = user.identities.find((identity) => identity.provider === AuthProvider.EMAIL);

    if (!emailIdentity?.passwordHash) {
      throw new ConflictException("This account uses Google sign-in.");
    }

    if (!user.emailVerifiedAt || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException("Verify your email before logging in.");
    }

    const passwordMatches = await bcrypt.compare(input.password, emailIdentity.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    await this.authRepository.updateLastLogin(user.id);

    return this.issueSession(user, context);
  }

  async handleGoogleLogin(
    profile: GoogleIdentityProfile,
    rawState: string | undefined,
    context: RequestContext,
  ) {
    const state = decodeGoogleState(rawState);

    const existingIdentity = await this.authRepository.findIdentity(AuthProvider.GOOGLE, profile.providerAccountId);
    if (existingIdentity) {
      await this.authRepository.updateLastLogin(existingIdentity.user.id);

      return {
        ...(await this.issueSession(existingIdentity.user, context)),
        redirectTo: state.redirectTo,
      };
    }

    const email = normalizeEmail(profile.email);
    const existingUser = await this.authRepository.findUserByEmail(email);

    let user: AuthRepositoryUser | null;
    if (existingUser) {
      user = await this.authRepository.linkGoogleIdentity(existingUser.id, profile.providerAccountId);

      if (!user) {
        throw new UnauthorizedException("Unable to link this Google account.");
      }

      if (!user.emailVerifiedAt || user.status !== UserStatus.ACTIVE) {
        user = await this.authRepository.activateVerifiedUser(user.id);
      }
    } else {
      if (!state.userType) {
        throw new BadRequestException("userType is required the first time a user signs in with Google.");
      }

      user = await this.authRepository.createGoogleUser({
        email,
        fullName: profile.fullName,
        userType: state.userType,
        providerAccountId: profile.providerAccountId,
      });
    }

    await this.authRepository.updateLastLogin(user.id);

    return {
      ...(await this.issueSession(user, context)),
      redirectTo: state.redirectTo,
    };
  }

  async refreshSession(refreshToken: string | undefined, context: RequestContext) {
    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token missing.");
    }

    const session = await this.authRepository.findSessionByRefreshTokenHash(hashValue(refreshToken));
    if (!session || session.revokedAt) {
      throw new UnauthorizedException("Session not found.");
    }

    if (session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException("Session expired.");
    }

    await this.authRepository.revokeSession(session.id);
    await this.authRepository.updateLastLogin(session.user.id);

    return this.issueSession(session.user, context);
  }

  async logout(refreshToken: string | undefined) {
    if (!refreshToken) {
      return;
    }

    await this.authRepository.revokeSessionByRefreshTokenHash(hashValue(refreshToken));
  }

  async getCurrentUser(userId: string): Promise<AuthUser> {
    const user = await this.authRepository.findUserById(userId);
    if (!user) {
      throw new UnauthorizedException("User not found.");
    }

    return this.toAuthUser(user);
  }

  private async issueSession(user: AuthRepositoryUser, context: RequestContext): Promise<SessionIssueResult> {
    const refreshToken = createOpaqueToken();
    const session = await this.authRepository.createSession({
      userId: user.id,
      refreshTokenHash: hashValue(refreshToken),
      expiresAt: addDays(new Date(), env.REFRESH_TOKEN_TTL_DAYS),
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      userType: user.userType,
      sessionId: session.id,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: env.JWT_ACCESS_SECRET,
      expiresIn: env.ACCESS_TOKEN_TTL,
    });

    return {
      accessToken,
      refreshToken,
      user: this.toAuthUser(user),
    };
  }

  private toAuthUser(user: AuthRepositoryUser): AuthUser {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName ?? null,
      userType: user.userType,
      status: user.status,
      emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    };
  }
}
