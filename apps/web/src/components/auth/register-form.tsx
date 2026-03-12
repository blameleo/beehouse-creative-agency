"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AccountTypeSwitch } from "@/components/auth/account-type-switch";
import { GoogleMark } from "@/components/auth/google-mark";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createGoogleAuthUrl, apiRequest, ApiError } from "@/lib/api";
import { getUserTypeCopy } from "@/lib/auth";
import {
  registerFormSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from "@/lib/forms/auth";

interface RegisterResponse {
  message: string;
  verificationToken?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [success, setSuccess] = useState<string | null>(null);
  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      userType: "TALENT",
    },
  });
  const userType = form.watch("userType");

  const copy = getUserTypeCopy(userType);

  async function handleSubmit(values: RegisterFormValues) {
    setSuccess(null);
    form.clearErrors("root");

    try {
      const response = await apiRequest<RegisterResponse>("/v1/auth/register/email", {
        method: "POST",
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          fullName: values.fullName,
          userType: values.userType,
        }),
      });

      if (response.verificationToken) {
        const params = new URLSearchParams({
          token: response.verificationToken,
          email: values.email,
        });
        router.push(`/verify-email?${params.toString()}`);
        return;
      }

      setSuccess(response.message);
      form.reset({
        fullName: "",
        email: "",
        password: "",
        userType: values.userType,
      });
    } catch (requestError) {
      form.setError("root", {
        message: requestError instanceof ApiError ? requestError.message : "Unable to create your account.",
      });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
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
            <Label htmlFor="full-name">Full name</Label>
            <Input
              id="full-name"
              placeholder={userType === "TALENT" ? "Avery Lane" : "Northline Studio"}
              {...form.register("fullName")}
            />
            <FormMessage>{form.formState.errors.fullName?.message}</FormMessage>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...form.register("email")}
            />
            <FormMessage>{form.formState.errors.email?.message}</FormMessage>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...form.register("password")}
            />
            <FormMessage>{form.formState.errors.password?.message}</FormMessage>
          </div>

          {form.formState.errors.root?.message ? (
            <Alert variant="destructive" description={form.formState.errors.root.message} />
          ) : null}
          {success ? <Alert variant="success" description={success} /> : null}

          <Button type="submit" className="w-full justify-center" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Creating..." : `Create ${copy.label.toLowerCase()} account`}
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
