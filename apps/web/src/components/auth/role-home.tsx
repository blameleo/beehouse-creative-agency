"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { AuthSession } from "@beehouse/contracts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, ApiError } from "@/lib/api";
import { getPostAuthRoute } from "@/lib/auth";

interface RoleHomeProps {
  expectedUserType: "TALENT" | "COMPANY";
  title: string;
}

export function RoleHome({ expectedUserType, title }: RoleHomeProps) {
  const router = useRouter();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const response = await apiRequest<AuthSession>("/v1/auth/me");

        if (cancelled) {
          return;
        }

        if (response.user.userType !== expectedUserType) {
          router.replace(getPostAuthRoute(response.user.userType));
          return;
        }

        setSession(response);
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError instanceof ApiError ? requestError.message : "Unable to load your session.");
          router.replace("/sign-in");
        }
      }
    }

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, [expectedUserType, router]);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">
        <Card>
          <CardHeader>
            <Badge>{expectedUserType === "TALENT" ? "Talent" : "Company"}</Badge>
            <CardTitle className="mt-3">{title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {session ? (
              <>
                <div className="space-y-1 border-b border-primary/12 pb-4">
                  <p className="text-lg font-medium text-foreground">{session.user.fullName || session.user.email}</p>
                  <p className="text-sm text-muted-foreground">{session.user.email}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/">Back to home</Link>
                  </Button>
                  <Button variant="outline" onClick={() => window.location.reload()}>
                    <RefreshCw className="size-4" />
                    Refresh
                  </Button>
                </div>
              </>
            ) : error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Loading...</p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
