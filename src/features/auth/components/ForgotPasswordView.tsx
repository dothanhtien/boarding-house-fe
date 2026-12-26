"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, MailCheck } from "lucide-react";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import { useCountdown } from "@/hooks/useCountdown";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useRevalidateOnLocaleChange } from "@/i18n/useRevalidateOnLocaleChange";
import type { ApiError } from "@/lib/axios";
import { normalizeEmail } from "@/utils/email";
import {
  PASSWORD_RESET_LINK_LIFETIME_MINUTES,
  RESEND_COOLDOWN_SECONDS,
} from "../constants";
import { useForgotPassword } from "../mutations";
import {
  buildForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../schemas";
import { formatRetryAfter } from "../utils";
import { AuthPanel } from "./AuthPanel";

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

interface ForgotPasswordViewProps {
  /** Prefills the email (`?email=`). */
  initialEmail?: string;
}

export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({
  initialEmail = "",
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<ApiError | null>(null);
  const { secondsLeft, start } = useCountdown();
  const forgotMutation = useForgotPassword();
  const schema = useLocalizedSchema(buildForgotPasswordSchema);
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: initialEmail },
  });
  useRevalidateOnLocaleChange({ errors, trigger });

  const isCoolingDown = secondsLeft > 0;
  const isLongWait = secondsLeft > RESEND_COOLDOWN_SECONDS;

  const send = (email: string) => {
    setGeneralError(null);
    forgotMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setSentTo(email);
          start(RESEND_COOLDOWN_SECONDS);
        },
        onError: (error: ApiError) => {
          if (
            error.errorCode === ApiErrorCode.RateLimited &&
            error.retryAfterSeconds
          ) {
            start(error.retryAfterSeconds);
            return;
          }
          setGeneralError(error);
        },
      },
    );
  };

  const sendLabel = sentTo
    ? t("auth.resendLink")
    : t("auth.forgotPassword.submit");
  const buttonLabel = forgotMutation.isPending
    ? t("auth.sending")
    : isCoolingDown && !isLongWait
      ? `${sendLabel} (${secondsLeft}s)`
      : sendLabel;

  const feedback = (
    <>
      {generalError && (
        <p className="text-error-500 text-sm" role="alert">
          {localizeApiError(generalError).message}
        </p>
      )}
      {isLongWait && (
        <p className="text-warning-600 dark:text-warning-500 text-sm">
          {t("auth.tooManyLinks", {
            duration: formatRetryAfter(secondsLeft, t),
          })}
        </p>
      )}
    </>
  );

  const signInLink = (chunks: React.ReactNode) => (
    <Link href={ROUTES.signIn} className={linkClassName}>
      {chunks}
    </Link>
  );

  const backToSignIn = (
    <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
      {t.rich("auth.rememberedIt", { link: signInLink })}
    </p>
  );

  if (sentTo) {
    return (
      <AuthPanel
        title={t("auth.checkEmailTitle")}
        description={
          <p>
            {t.rich("auth.forgotPassword.sent", {
              email: sentTo,
              lifetime: formatRetryAfter(
                PASSWORD_RESET_LINK_LIFETIME_MINUTES * 60,
                t,
              ),
              b: (chunks) => (
                <span className="font-medium text-gray-800 dark:text-white/90">
                  {chunks}
                </span>
              ),
            })}
          </p>
        }
        icon={<MailCheck className="text-brand-500 h-10 w-10" aria-hidden />}
      >
        <div className="space-y-4">
          {feedback}
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-full"
            disabled={forgotMutation.isPending || isCoolingDown}
            onClick={() => send(sentTo)}
          >
            {buttonLabel}
          </Button>
        </div>
        <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
          {t.rich("auth.forgotPassword.wrongEmail", {
            change: (chunks) => (
              <button
                type="button"
                className={`cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${linkClassName}`}
                disabled={forgotMutation.isPending}
                onClick={() => {
                  setSentTo(null);
                  setGeneralError(null);
                }}
              >
                {chunks}
              </button>
            ),
            link: signInLink,
          })}
        </p>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title={t("auth.forgotPassword.title")}
      description={<p>{t("auth.forgotPassword.description")}</p>}
      icon={<KeyRound className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <Form
        onSubmit={handleSubmit((values) => send(normalizeEmail(values.email)))}
        className="space-y-4"
      >
        <div>
          <Label htmlFor="forgotPasswordEmail">
            {t("common.fields.email")} <span className="text-error-500">*</span>
          </Label>
          <Input
            id="forgotPasswordEmail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={!!errors.email}
            hint={errors.email?.message}
            {...register("email")}
          />
        </div>

        {feedback}

        <Button
          type="submit"
          size="sm"
          className="w-full"
          disabled={forgotMutation.isPending || isCoolingDown}
        >
          {buttonLabel}
        </Button>
      </Form>
      {backToSignIn}
    </AuthPanel>
  );
};
