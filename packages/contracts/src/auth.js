"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authSessionSchema = exports.authUserSchema = exports.startGoogleAuthSchema = exports.loginWithEmailSchema = exports.verifyEmailSchema = exports.registerWithEmailSchema = exports.publicUserTypeSchema = exports.userTypeSchema = exports.userStatusSchema = void 0;
const zod_1 = require("zod");
exports.userStatusSchema = zod_1.z.enum([
    "PENDING_VERIFICATION",
    "ACTIVE",
    "SUSPENDED",
    "DELETED",
]);
exports.userTypeSchema = zod_1.z.enum([
    "TALENT",
    "COMPANY",
    "PLATFORM_ADMIN",
]);
exports.publicUserTypeSchema = zod_1.z.enum([
    "TALENT",
    "COMPANY",
]);
exports.registerWithEmailSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email(),
    password: zod_1.z.string().min(8).max(72),
    fullName: zod_1.z.string().trim().min(1).max(120).optional(),
    userType: exports.publicUserTypeSchema,
});
exports.verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().trim().min(32),
});
exports.loginWithEmailSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email(),
    password: zod_1.z.string().min(8).max(72),
});
exports.startGoogleAuthSchema = zod_1.z.object({
    userType: exports.publicUserTypeSchema.optional(),
    redirectTo: zod_1.z.string().trim().optional(),
});
exports.authUserSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    email: zod_1.z.string().email(),
    fullName: zod_1.z.string().nullable(),
    userType: exports.userTypeSchema,
    status: exports.userStatusSchema,
    emailVerifiedAt: zod_1.z.string().datetime().nullable(),
});
exports.authSessionSchema = zod_1.z.object({
    user: exports.authUserSchema,
});
