"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import type { AuthSession } from "@beehouse/contracts";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, apiRequest } from "@/lib/api";
import { verifyEmailFormSchema, type VerifyEmailFormValues } from "@/lib/forms/auth";
import { getPostAuthRoute } from "@/lib/auth";

interface VerifyEmailFormProps {
  initialToken?: string;
}

export function VerifyEmailForm({ initialToken = "" }: VerifyEmailFormProps) {
  const router = useRouter();
  const form = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailFormSchema),
    defaultValues: {
      token: initialToken,
    },
  });

  async function handleSubmit(values: VerifyEmailFormValues) {
    form.clearErrors("root");

    try {
      const response = await apiRequest<AuthSession>("/v1/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token: values.token }),
      });

      router.push(getPostAuthRoute(response.user.userType));
    } catch (requestError) {
      form.setError("root", {
        message: requestError instanceof ApiError ? requestError.message : "Unable to verify your email.",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>Enter your token.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)} noValidate>
          <div className="space-y-2">
            <Label htmlFor="verification-token">Verification token</Label>
            <Input
              id="verification-token"
              placeholder="Paste your token"
              {...form.register("token")}
            />
            <FormMessage>{form.formState.errors.token?.message}</FormMessage>
          </div>

          {form.formState.errors.root?.message ? (
            <Alert variant="destructive" description={form.formState.errors.root.message} />
          ) : null}

          <Button type="submit" className="w-full justify-center" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Verifying..." : "Continue"}
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
