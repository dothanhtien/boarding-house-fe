"use client";

import React, { useState } from "react";
import Link from "next/link";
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

const linkLifetime = formatRetryAfter(
  PASSWORD_RESET_LINK_LIFETIME_MINUTES * 60,
);

interface ForgotPasswordViewProps {
  /** Prefills the email (`?email=`). */
  initialEmail?: string;
}

export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({
  initialEmail = "",
}) => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const { secondsLeft, start } = useCountdown();
  const forgotMutation = useForgotPassword();
  const schema = useLocalizedSchema(buildForgotPasswordSchema);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: initialEmail },
  });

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
          setGeneralError(error.message);
        },
      },
    );
  };

  const sendLabel = sentTo ? "Resend link" : "Send reset link";
  const buttonLabel = forgotMutation.isPending
    ? "Sending..."
    : isCoolingDown && !isLongWait
      ? `${sendLabel} (${secondsLeft}s)`
      : sendLabel;

  const feedback = (
    <>
      {generalError && (
        <p className="text-error-500 text-sm" role="alert">
          {generalError}
        </p>
      )}
      {isLongWait && (
        <p className="text-warning-600 dark:text-warning-500 text-sm">
          You&apos;ve requested too many links. Try again in{" "}
          {formatRetryAfter(secondsLeft)}.
        </p>
      )}
    </>
  );

  const backToSignIn = (
    <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
      Remembered it?{" "}
      <Link href={ROUTES.signIn} className={linkClassName}>
        Sign in
      </Link>
    </p>
  );

  if (sentTo) {
    return (
      <AuthPanel
        title="Check your email"
        description={
          <p>
            If an account uses{" "}
            <span className="font-medium text-gray-800 dark:text-white/90">
              {sentTo}
            </span>
            , we&apos;ve sent a link to reset its password. The link expires in{" "}
            {linkLifetime}.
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
          Wrong email?{" "}
          <button
            type="button"
            className={`cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${linkClassName}`}
            disabled={forgotMutation.isPending}
            onClick={() => {
              setSentTo(null);
              setGeneralError(null);
            }}
          >
            Use another one
          </button>
          {" · "}
          <Link href={ROUTES.signIn} className={linkClassName}>
            Back to sign in
          </Link>
        </p>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel
      title="Forgot your password?"
      description={
        <p>
          Enter the email of your account and we&apos;ll send you a link to set
          a new password.
        </p>
      }
      icon={<KeyRound className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <Form
        onSubmit={handleSubmit((values) => send(normalizeEmail(values.email)))}
        className="space-y-4"
      >
        <div>
          <Label htmlFor="forgotPasswordEmail">
            Email <span className="text-error-500">*</span>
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
