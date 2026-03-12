import type { Request, Response } from "express";
import {
  Inject,
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ZodError, type ZodTypeAny } from "zod";
import {
  loginWithEmailSchema,
  registerWithEmailSchema,
  verifyEmailSchema,
} from "@beehouse/contracts";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { env } from "../../config/env";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "./auth.constants";
import { AuthService } from "./auth.service";
import type { GoogleIdentityProfile, JwtPayload } from "./auth.types";
import { durationToMilliseconds } from "./auth.utils";
import { GoogleAuthGuard } from "./guards/google-auth.guard";

type RequestWithGoogleUser = Request & {
  user: GoogleIdentityProfile;
};

@Controller("auth")
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Post("register/email")
  async registerWithEmail(@Body() body: unknown) {
    return this.authService.registerWithEmail(this.parseSchema(registerWithEmailSchema, body));
  }

  @Post("verify-email")
  async verifyEmail(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.authService.verifyEmail(
      this.parseSchema(verifyEmailSchema, body),
      this.requestContext(request),
    );

    this.setAuthCookies(response, session.accessToken, session.refreshToken);

    return {
      user: session.user,
    };
  }

  @Post("login/email")
  async loginWithEmail(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const session = await this.authService.loginWithEmail(
      this.parseSchema(loginWithEmailSchema, body),
      this.requestContext(request),
    );

    this.setAuthCookies(response, session.accessToken, session.refreshToken);

    return {
      user: session.user,
    };
  }

  @Get("google")
  @UseGuards(GoogleAuthGuard)
  googleAuth() {}

  @Get("google/callback")
  @UseGuards(GoogleAuthGuard)
  async googleCallback(
    @Req() request: RequestWithGoogleUser,
    @Res() response: Response,
    @Query("state") rawState?: string,
  ) {
    const session = await this.authService.handleGoogleLogin(
      request.user,
      rawState,
      this.requestContext(request),
    );

    this.setAuthCookies(response, session.accessToken, session.refreshToken);
    response.redirect(new URL(session.redirectTo ?? "/auth/callback", env.WEB_APP_URL).toString());
  }

  @Post("refresh")
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const session = await this.authService.refreshSession(
      request.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined,
      this.requestContext(request),
    );

    this.setAuthCookies(response, session.accessToken, session.refreshToken);

    return {
      user: session.user,
    };
  }

  @Post("logout")
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(request.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined);
    this.clearAuthCookies(response);

    return {
      success: true,
    };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: JwtPayload) {
    return {
      user: await this.authService.getCurrentUser(user.sub),
    };
  }

  private parseSchema<TSchema extends ZodTypeAny>(schema: TSchema, payload: unknown) {
    try {
      return schema.parse(payload);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new BadRequestException(error.flatten());
      }

      throw error;
    }
  }

  private requestContext(request: Request) {
    return {
      ipAddress: request.ip,
      userAgent: request.headers["user-agent"],
    };
  }

  private setAuthCookies(response: Response, accessToken: string, refreshToken: string) {
    const baseCookieOptions = {
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: "lax" as const,
      path: "/",
      domain: env.AUTH_COOKIE_DOMAIN || undefined,
    };

    response.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
      ...baseCookieOptions,
      maxAge: durationToMilliseconds(env.ACCESS_TOKEN_TTL),
    });
    response.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      ...baseCookieOptions,
      maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  private clearAuthCookies(response: Response) {
    response.clearCookie(ACCESS_TOKEN_COOKIE, {
      path: "/",
      domain: env.AUTH_COOKIE_DOMAIN || undefined,
    });
    response.clearCookie(REFRESH_TOKEN_COOKIE, {
      path: "/",
      domain: env.AUTH_COOKIE_DOMAIN || undefined,
    });
  }
}
