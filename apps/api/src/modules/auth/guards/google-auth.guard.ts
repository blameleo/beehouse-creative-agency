import type { Request } from "express";
import { ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { encodeGoogleState, sanitizeRedirectPath } from "../auth.utils";

@Injectable()
export class GoogleAuthGuard extends AuthGuard("google") {
  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const query = request.query as Record<string, string | undefined>;
    const userType = query.userType === "TALENT" || query.userType === "COMPANY" ? query.userType : undefined;
    const redirectTo = sanitizeRedirectPath(query.redirectTo);

    return {
      scope: ["openid", "email", "profile"],
      state: encodeGoogleState({ userType, redirectTo }),
    };
  }
}
