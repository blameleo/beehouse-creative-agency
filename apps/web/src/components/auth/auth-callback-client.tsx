"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { AuthSession } from "@beehouse/contracts";

import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, ApiError } from "@/lib/api";
import { getPostAuthRoute } from "@/lib/auth";

export function AuthCallbackClient() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      try {
        const response = await apiRequest<AuthSession>("/v1/auth/me");
        if (!cancelled) {
          router.replace(getPostAuthRoute(response.user.userType));
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError instanceof ApiError ? requestError.message : "Unable to complete sign-in.");
        }
      }
    }

    void hydrateSession();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Signing you in</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error ? (
          <Alert variant="destructive" description={error} />
        ) : (
          <div className="flex items-center gap-3 rounded-md border border-primary bg-transparent px-4 py-4">
            <div className="size-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
            <p className="text-sm text-muted-foreground">Please wait.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
