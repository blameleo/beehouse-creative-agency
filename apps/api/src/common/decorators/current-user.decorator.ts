import { createParamDecorator, ExecutionContext } from "@nestjs/common";

import type { JwtPayload } from "../../modules/auth/auth.types";

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
  return request.user;
});
