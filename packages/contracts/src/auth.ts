import { z } from "zod";

export const userStatusSchema = z.enum([
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "DELETED",
]);

export const userTypeSchema = z.enum([
  "TALENT",
  "COMPANY",
  "PLATFORM_ADMIN",
]);

export const publicUserTypeSchema = z.enum([
  "TALENT",
  "COMPANY",
]);

export const registerWithEmailSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
  fullName: z.string().trim().min(1).max(120).optional(),
  userType: publicUserTypeSchema,
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(32),
});

export const loginWithEmailSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
});

export const startGoogleAuthSchema = z.object({
  userType: publicUserTypeSchema.optional(),
  redirectTo: z.string().trim().optional(),
});

export const authUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().nullable(),
  userType: userTypeSchema,
  status: userStatusSchema,
  emailVerifiedAt: z.string().datetime().nullable(),
});

export const authSessionSchema = z.object({
  user: authUserSchema,
});

export type RegisterWithEmailInput = z.infer<typeof registerWithEmailSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type LoginWithEmailInput = z.infer<typeof loginWithEmailSchema>;
export type StartGoogleAuthInput = z.infer<typeof startGoogleAuthSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
