import { Inject, Injectable } from "@nestjs/common";
import { AuthProvider, Prisma, UserStatus, VerificationTokenPurpose } from "@prisma/client";

import { PrismaService } from "../../prisma/prisma.service";

const userInclude = {
  identities: true,
} as const;

const sessionInclude = {
  user: {
    include: {
      identities: true,
    },
  },
} as const;

const verificationInclude = {
  user: {
    include: {
      identities: true,
    },
  },
} as const;

export type AuthRepositoryUser = Prisma.UserGetPayload<{ include: typeof userInclude }>;
export type AuthRepositorySession = Prisma.SessionGetPayload<{ include: typeof sessionInclude }>;
export type AuthRepositoryVerification = Prisma.VerificationTokenGetPayload<{ include: typeof verificationInclude }>;

@Injectable()
export class AuthRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: userInclude,
    });
  }

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: userInclude,
    });
  }

  findIdentity(provider: AuthProvider, providerAccountId: string) {
    return this.prisma.authIdentity.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
      include: {
        user: {
          include: userInclude,
        },
      },
    });
  }

  createEmailUser(params: {
    email: string;
    fullName?: string;
    userType: "TALENT" | "COMPANY";
    passwordHash: string;
    verificationTokenHash: string;
    verificationExpiresAt: Date;
  }) {
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.create({
        data: {
          email: params.email,
          fullName: params.fullName,
          userType: params.userType,
          status: UserStatus.PENDING_VERIFICATION,
          identities: {
            create: {
              provider: AuthProvider.EMAIL,
              providerAccountId: params.email,
              passwordHash: params.passwordHash,
            },
          },
        },
        include: userInclude,
      });

      await tx.verificationToken.create({
        data: {
          userId: user.id,
          purpose: VerificationTokenPurpose.EMAIL_VERIFICATION,
          tokenHash: params.verificationTokenHash,
          expiresAt: params.verificationExpiresAt,
        },
      });

      return user;
    });
  }

  createVerificationToken(params: {
    userId: string;
    purpose: VerificationTokenPurpose;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return this.prisma.verificationToken.create({
      data: params,
    });
  }

  findVerificationToken(tokenHash: string, purpose: VerificationTokenPurpose) {
    return this.prisma.verificationToken.findFirst({
      where: {
        tokenHash,
        purpose,
      },
      include: verificationInclude,
    });
  }

  markVerificationTokenUsed(tokenId: string) {
    return this.prisma.verificationToken.update({
      where: { id: tokenId },
      data: { usedAt: new Date() },
    });
  }

  activateVerifiedUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
      },
      include: userInclude,
    });
  }

  createGoogleUser(params: {
    email: string;
    fullName?: string;
    userType: "TALENT" | "COMPANY";
    providerAccountId: string;
  }) {
    return this.prisma.user.create({
      data: {
        email: params.email,
        fullName: params.fullName,
        userType: params.userType,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: new Date(),
        identities: {
          create: {
            provider: AuthProvider.GOOGLE,
            providerAccountId: params.providerAccountId,
          },
        },
      },
      include: userInclude,
    });
  }

  async linkGoogleIdentity(userId: string, providerAccountId: string) {
    await this.prisma.authIdentity.create({
      data: {
        userId,
        provider: AuthProvider.GOOGLE,
        providerAccountId,
      },
    });

    return this.findUserById(userId);
  }

  createSession(params: {
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return this.prisma.session.create({
      data: params,
    });
  }

  findSessionByRefreshTokenHash(refreshTokenHash: string) {
    return this.prisma.session.findUnique({
      where: { refreshTokenHash },
      include: sessionInclude,
    });
  }

  revokeSession(sessionId: string) {
    return this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  revokeSessionByRefreshTokenHash(refreshTokenHash: string) {
    return this.prisma.session.updateMany({
      where: {
        refreshTokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  updateLastLogin(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }
}
