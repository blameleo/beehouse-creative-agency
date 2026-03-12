import { publicUserTypeSchema } from "@beehouse/contracts";
import { z } from "zod";

const optionalFullNameSchema = z
  .union([
    z.string().trim().min(1, "Enter a name.").max(120, "Use 120 characters or fewer."),
    z.literal(""),
  ])
  .transform((value) => {
    const trimmedValue = value.trim();
    return trimmedValue === "" ? undefined : trimmedValue;
  });

export const registerFormSchema = z.object({
  fullName: optionalFullNameSchema,
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
  userType: publicUserTypeSchema,
});

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
  userType: publicUserTypeSchema,
});

export const verifyEmailFormSchema = z.object({
  token: z.string().trim().min(32, "Enter a valid verification token."),
});

export type RegisterFormInput = z.input<typeof registerFormSchema>;
export type RegisterFormValues = z.output<typeof registerFormSchema>;
export type LoginFormValues = z.output<typeof loginFormSchema>;
export type VerifyEmailFormValues = z.output<typeof verifyEmailFormSchema>;
