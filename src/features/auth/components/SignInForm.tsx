"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import Input from "@/components/form/input/InputField";
import { PasswordInput } from "@/components/form/input/PasswordInput";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import { useCountdown } from "@/hooks/useCountdown";
import { tenancyQueryOptions } from "@/features/tenant-portal/queries";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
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

type SignInError =
  | { kind: "identifierRequired" }
  | { kind: "passwordRequired" }
  | { kind: "api"; error: ApiError };

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

export default function SignInForm({
  initialIdentifier = "",
  justVerified = false,
  justResetPassword = false,
}: SignInFormProps) {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const [loginData, setLoginData] = useState({
    identifier: initialIdentifier,
    password: "",
  });
  const [error, setError] = useState<SignInError | null>(null);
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

  function getErrorMessage(error: SignInError) {
    switch (error.kind) {
      case "identifierRequired":
        return t("validation.emailOrPhoneRequired");
      case "passwordRequired":
        return t("validation.required", { label: t("common.fields.password") });
      case "api":
        return localizeApiError(error.error).message;
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const identifier = loginData.identifier?.trim();
    const password = loginData.password;

    if (!identifier) {
      setError({ kind: "identifierRequired" });
      return;
    }

    if (!password) {
      setError({ kind: "passwordRequired" });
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
          setError({ kind: "api", error });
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
              {t("auth.signIn.title")}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("auth.signIn.description")}
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                {justVerified && !error && rateLimitedFor === 0 && (
                  <p className="text-success-600 dark:text-success-500 text-sm">
                    {t("auth.signIn.emailVerified")}
                  </p>
                )}
                {justResetPassword && !error && rateLimitedFor === 0 && (
                  <p className="text-success-600 dark:text-success-500 text-sm">
                    {t("auth.signIn.passwordReset")}
                  </p>
                )}
                {error && (
                  <p className="text-error-500 text-sm" role="alert">
                    {getErrorMessage(error)}
                  </p>
                )}
                {rateLimitedFor > 0 && (
                  <p className="text-error-500 text-sm" role="alert">
                    {t.rich("auth.signIn.rateLimited", {
                      duration: formatRetryAfter(rateLimitedFor, t),
                      link: (chunks) => (
                        <Link
                          href={forgotPasswordHref}
                          className={linkClassName}
                        >
                          {chunks}
                        </Link>
                      ),
                    })}
                  </p>
                )}
                <div>
                  <Label>
                    {t("auth.signIn.identifier")}{" "}
                    <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input
                    placeholder={t("auth.signIn.identifierPlaceholder")}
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
                    {t("common.fields.password")}{" "}
                    <span className="text-error-500">*</span>{" "}
                  </Label>
                  <PasswordInput
                    placeholder={t("auth.signIn.passwordPlaceholder")}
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
                    {t("auth.signIn.forgotPassword")}
                  </Link>
                </div>
                <div>
                  <Button className="w-full" size="sm" disabled={isSigningIn}>
                    {isSigningIn
                      ? t("auth.signIn.submitting")
                      : t("auth.signIn.submit")}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
                {t.rich("auth.signIn.noAccount", {
                  link: (chunks) => (
                    <Link href={ROUTES.signUp} className={linkClassName}>
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
