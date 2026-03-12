import type { AuthUser } from "@beehouse/contracts";

export interface JwtPayload {
  sub: string;
  email: string;
  userType: AuthUser["userType"];
  sessionId: string;
}

export interface RequestContext {
  ipAddress?: string;
  userAgent?: string;
}

export interface GoogleIdentityProfile {
  providerAccountId: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
}

export interface GoogleAuthState {
  userType?: "TALENT" | "COMPANY";
  redirectTo?: string;
}

export interface SessionIssueResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  redirectTo?: string;
}
