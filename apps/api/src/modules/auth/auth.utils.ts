import { createHash, randomBytes } from "node:crypto";

import type { GoogleAuthState } from "./auth.types";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function createOpaqueToken() {
  return randomBytes(32).toString("hex");
}

export function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function addHours(date: Date, hours: number) {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function durationToMilliseconds(input: string) {
  const match = /^(\d+)([smhd])$/.exec(input.trim());
  if (!match) {
    throw new Error(`Unsupported duration: ${input}`);
  }

  const value = Number(match[1]);
  const unit = match[2];

  switch (unit) {
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    case "d":
      return value * 24 * 60 * 60 * 1000;
    default:
      throw new Error(`Unsupported duration unit: ${unit}`);
  }
}

export function sanitizeRedirectPath(value?: string) {
  if (!value) {
    return undefined;
  }

  if (!value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }

  return value;
}

export function encodeGoogleState(state: GoogleAuthState) {
  return Buffer.from(JSON.stringify(state), "utf8").toString("base64url");
}

export function decodeGoogleState(value?: string): GoogleAuthState {
  if (!value) {
    return {};
  }

  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as GoogleAuthState;
    return {
      userType: parsed.userType === "TALENT" || parsed.userType === "COMPANY" ? parsed.userType : undefined,
      redirectTo: sanitizeRedirectPath(parsed.redirectTo),
    };
  } catch {
    return {};
  }
}
