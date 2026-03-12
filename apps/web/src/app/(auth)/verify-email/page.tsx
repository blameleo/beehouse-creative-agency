import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";

interface VerifyEmailPageProps {
  searchParams?: Promise<{
    token?: string;
  }>;
}

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};

  return (
    <AuthShell
      eyebrow="Verify"
      title="Verify email"
      footer={
        <>
          Back to{" "}
          <Link href="/sign-up" className="font-medium text-foreground underline decoration-primary/40 underline-offset-4">
            sign up
          </Link>
        </>
      }
    >
      <VerifyEmailForm initialToken={resolvedSearchParams.token} />
    </AuthShell>
  );
}
