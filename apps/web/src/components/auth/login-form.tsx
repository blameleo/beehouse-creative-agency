"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import type { AuthSession } from "@beehouse/contracts";

import { AccountTypeSwitch } from "@/components/auth/account-type-switch";
import { GoogleMark } from "@/components/auth/google-mark";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ApiError, apiRequest, createGoogleAuthUrl } from "@/lib/api";
import { loginFormSchema, type LoginFormValues } from "@/lib/forms/auth";
import { getPostAuthRoute, getUserTypeCopy } from "@/lib/auth";

export function LoginForm() {
  const router = useRouter();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
      userType: "TALENT",
    },
  });
  const userType = form.watch("userType");

  const copy = getUserTypeCopy(userType);

  async function handleSubmit(values: LoginFormValues) {
    form.clearErrors("root");

    try {
      const response = await apiRequest<AuthSession>("/v1/auth/login/email", {
        method: "POST",
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      router.push(getPostAuthRoute(response.user.userType));
    } catch (requestError) {
      form.setError("root", {
        message: requestError instanceof ApiError ? requestError.message : "Unable to sign you in.",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Google or email.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AccountTypeSwitch
          value={userType}
          onChange={(value) => {
            form.setValue("userType", value, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            });
          }}
        />

        <a href={createGoogleAuthUrl(userType)} className="block">
          <Button type="button" variant="outline" className="w-full justify-center">
            <span className="inline-flex items-center gap-2">
              <span className="flex size-5 items-center justify-center">
                <GoogleMark />
              </span>
              Continue with Google
            </span>
          </Button>
        </a>

        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <Separator className="flex-1" />
          or
          <Separator className="flex-1" />
        </div>

        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)} noValidate>
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...form.register("email")}
            />
            <FormMessage>{form.formState.errors.email?.message}</FormMessage>
          </div>
          <div className="space-y-2">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              {...form.register("password")}
            />
            <FormMessage>{form.formState.errors.password?.message}</FormMessage>
          </div>

          {form.formState.errors.root?.message ? (
            <Alert variant="destructive" description={form.formState.errors.root.message} />
          ) : null}

          <Button type="submit" className="w-full justify-center" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
