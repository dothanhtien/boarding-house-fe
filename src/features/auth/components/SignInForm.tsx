"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Input from "@/components/form/input/InputField";
import { PasswordInput } from "@/components/form/input/PasswordInput";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import { useCountdown } from "@/hooks/useCountdown";
import { tenancyQueryOptions } from "@/features/tenant-portal/queries";
import type { ApiError } from "@/lib/axios";
import { useWorkspaceStore } from "@/store/workspaceStore";
import { normalizeEmail } from "@/utils/email";
import { getSafeRedirect } from "@/utils/redirect";
import { useLogin } from "../mutations";
import type { AuthUser } from "../types";
import { formatRetryAfter } from "../utils";
import { getHomePath, needsTenancyForHome } from "../workspace";

interface SignInFormProps {
  /** Prefills "Email or phone" (`?identifier=`). */
  initialIdentifier?: string;
  /** Arrived from a verified email link (`?verified=1`). */
  justVerified?: boolean;
  /** Arrived after resetting the password (`?reset=1`). */
  justResetPassword?: boolean;
}

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

export default function SignInForm({
  initialIdentifier = "",
  justVerified = false,
  justResetPassword = false,
}: SignInFormProps) {
  const router = useRouter();
  const [loginData, setLoginData] = useState({
    identifier: initialIdentifier,
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const { secondsLeft: rateLimitedFor, start: startRateLimit } = useCountdown();
  const loginMutation = useLogin();
  const queryClient = useQueryClient();
  const [isRedirecting, setIsRedirecting] = useState(false);
  const isSigningIn = loginMutation.isPending || isRedirecting;
  const typedIdentifier = loginData.identifier.trim();
  const forgotPasswordHref = ROUTES.forgotPassword({
    email: typedIdentifier.includes("@")
      ? normalizeEmail(typedIdentifier)
      : undefined,
  });

  async function resolveHomePath(user: AuthUser) {
    const { lastWorkspace } = useWorkspaceStore.getState();
    if (!needsTenancyForHome(user, lastWorkspace)) {
      return getHomePath(user, null, lastWorkspace);
    }
    try {
      const tenancy = await queryClient.fetchQuery(tenancyQueryOptions);
      return getHomePath(user, tenancy, lastWorkspace);
    } catch {
      return getHomePath(user, null, lastWorkspace);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const identifier = loginData.identifier?.trim();
    const password = loginData.password;

    if (!identifier) {
      setError("Email or phone is required");
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    loginMutation.mutate(
      { identifier, password },
      {
        onSuccess: async (user) => {
          setLoginData({ identifier: "", password: "" });
          setIsRedirecting(true);
          const redirect = new URLSearchParams(window.location.search).get(
            "redirect",
          );
          window.location.replace(
            redirect ? getSafeRedirect(redirect) : await resolveHomePath(user),
          );
        },
        onError: (error: ApiError) => {
          if (error.errorCode === ApiErrorCode.EmailNotVerified) {
            router.push(
              ROUTES.checkEmail({ email: normalizeEmail(identifier) }),
            );
            return;
          }
          if (
            error.errorCode === ApiErrorCode.RateLimited &&
            error.retryAfterSeconds
          ) {
            startRateLimit(error.retryAfterSeconds);
            return;
          }
          setError(error.message ?? "An error occurred when signing in");
        },
      },
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="text-title-sm sm:text-title-md mb-2 font-semibold text-gray-800 dark:text-white/90">
              Sign In
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email and password to sign in!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {justVerified && !error && rateLimitedFor === 0 && (
                  <p className="text-success-600 dark:text-success-500 text-sm">
                    Your email is verified. Sign in to continue.
                  </p>
                )}
                {justResetPassword && !error && rateLimitedFor === 0 && (
                  <p className="text-success-600 dark:text-success-500 text-sm">
                    Your password has been reset. Sign in with your new
                    password.
                  </p>
                )}
                {error && (
                  <p className="text-error-500 text-sm" role="alert">
                    {error}
                  </p>
                )}
                {rateLimitedFor > 0 && (
                  <p className="text-error-500 text-sm" role="alert">
                    Too many failed sign-in attempts. Try again in{" "}
                    {formatRetryAfter(rateLimitedFor)}.{" "}
                    <Link href={forgotPasswordHref} className={linkClassName}>
                      Reset your password
                    </Link>
                  </p>
                )}
                <div>
                  <Label>
                    Email or phone{" "}
                    <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input
                    placeholder="Email or phone number"
                    type="text"
                    autoComplete="username"
                    defaultValue={initialIdentifier}
                    onChange={(e) =>
                      setLoginData((prev) => ({
                        ...prev,
                        identifier: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <Label>
                    Password <span className="text-error-500">*</span>{" "}
                  </Label>
                  <PasswordInput
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    onChange={(e) =>
                      setLoginData((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex items-center justify-end">
                  <Link
                    href={forgotPasswordHref}
                    className={`text-sm ${linkClassName}`}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div>
                  <Button className="w-full" size="sm" disabled={isSigningIn}>
                    {isSigningIn ? "Signing in..." : "Sign in"}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
                Don&apos;t have an account? {""}
                <Link
                  href={ROUTES.signUp}
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
