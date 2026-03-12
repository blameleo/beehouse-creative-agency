import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";
import { AuthCallbackClient } from "@/components/auth/auth-callback-client";

export default function AuthCallbackPage() {
  return (
    <AuthShell
      eyebrow="Google"
      title="Signing you in"
      footer={
        <>
          If this stalls,{" "}
          <Link href="/sign-in" className="font-medium text-foreground underline decoration-primary/40 underline-offset-4">
            sign in
          </Link>
        </>
      }
    >
      <AuthCallbackClient />
    </AuthShell>
  );
}
