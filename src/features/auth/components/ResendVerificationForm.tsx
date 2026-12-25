"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import { useCountdown } from "@/hooks/useCountdown";
import { useLocalizedSchema } from "@/i18n/translator";
import type { ApiError } from "@/lib/axios";
import { normalizeEmail } from "@/utils/email";
import { RESEND_COOLDOWN_SECONDS } from "../constants";
import { useResendVerificationEmail } from "../mutations";
import {
  buildResendVerificationSchema,
  type ResendVerificationFormValues,
} from "../schemas";
import { formatRetryAfter } from "../utils";

interface ResendVerificationFormProps {
  email?: string;
  initialCooldownSeconds?: number;
  submitLabel?: string;
  onSent?: (email: string) => void;
}

export const ResendVerificationForm: React.FC<ResendVerificationFormProps> = ({
  email,
  initialCooldownSeconds = 0,
  submitLabel = "Resend link",
  onSent,
}) => {
  const [generalError, setGeneralError] = useState<string | null>(null);
  const { secondsLeft, start } = useCountdown(initialCooldownSeconds);
  const resendMutation = useResendVerificationEmail();
  const schema = useLocalizedSchema(buildResendVerificationSchema);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResendVerificationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: email ?? "" },
  });

  const isCoolingDown = secondsLeft > 0;
  const isLongWait = secondsLeft > RESEND_COOLDOWN_SECONDS;

  const onSubmit = (values: ResendVerificationFormValues) => {
    setGeneralError(null);
    const normalized = normalizeEmail(values.email);

    resendMutation.mutate(
      { email: normalized },
      {
        onSuccess: () => {
          toast.success("We've sent a new verification link");
          start(RESEND_COOLDOWN_SECONDS);
          onSent?.(normalized);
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

  const buttonLabel = resendMutation.isPending
    ? "Sending..."
    : isCoolingDown && !isLongWait
      ? `${submitLabel} (${secondsLeft}s)`
      : submitLabel;

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!email && (
        <div>
          <Label htmlFor="resendEmail">
            Email <span className="text-error-500">*</span>
          </Label>
          <Input
            id="resendEmail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={!!errors.email}
            hint={errors.email?.message}
            {...register("email")}
          />
        </div>
      )}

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

      <Button
        type="submit"
        size="sm"
        className="w-full"
        disabled={resendMutation.isPending || isCoolingDown}
      >
        {buttonLabel}
      </Button>
    </Form>
  );
};
