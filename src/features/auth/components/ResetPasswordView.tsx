"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleX, KeyRound } from "lucide-react";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import { PasswordInput } from "@/components/form/input/PasswordInput";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { useLocalizedSchema } from "@/i18n/translator";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { clearSessionMarker } from "@/utils/sessionMarker";
import { PASSWORD_RESET_LINK_LIFETIME_MINUTES } from "../constants";
import { useResetPassword } from "../mutations";
import {
  buildResetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas";
import { formatRetryAfter } from "../utils";
import { AuthPanel } from "./AuthPanel";

const linkClassName = "text-brand-500 hover:text-brand-600 dark:text-brand-400";

const InvalidLink: React.FC = () => (
  <AuthPanel
    title="This link is invalid or has expired"
    description={
      <p>
        Password reset links expire after{" "}
        {formatRetryAfter(PASSWORD_RESET_LINK_LIFETIME_MINUTES * 60)} and work
        only once. Request a new one to continue.
      </p>
    }
    icon={<CircleX className="text-error-500 h-10 w-10" aria-hidden />}
  >
    <Link
      href={ROUTES.forgotPassword()}
      className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 inline-flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-medium text-white transition"
    >
      Request a new link
    </Link>
    <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
      Remembered it?{" "}
      <Link href={ROUTES.signIn} className={linkClassName}>
        Sign in
      </Link>
    </p>
  </AuthPanel>
);

interface ResetPasswordViewProps {
  /** `?token=` from the link in the email. */
  token?: string;
}

export const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({
  token: rawToken,
}) => {
  const token = rawToken?.trim() ?? "";
  const router = useRouter();
  const [isInvalid, setIsInvalid] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const resetMutation = useResetPassword();
  const schema = useLocalizedSchema(buildResetPasswordSchema);
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", passwordConfirmation: "" },
    mode: "onTouched",
  });

  if (!token || isInvalid) return <InvalidLink />;

  const isSubmitting = resetMutation.isPending || resetMutation.isSuccess;

  const onSubmit = (values: ResetPasswordFormValues) => {
    setGeneralError(null);
    resetMutation.mutate(
      { token, ...values },
      {
        onSuccess: () => {
          clearSessionMarker();
          router.replace(ROUTES.signInWith({ passwordReset: true }));
        },
        onError: (error: ApiError) => {
          const isLinkError =
            !error.errors ||
            Object.keys(error.errors).some(
              (field) => field.toLowerCase() === "token",
            );
          if (error.status === HttpStatus.BadRequest && isLinkError) {
            setIsInvalid(true);
            return;
          }
          applyApiFormErrors(
            error,
            ["password", "passwordConfirmation"],
            setError,
            setGeneralError,
          );
        },
      },
    );
  };

  return (
    <AuthPanel
      title="Set a new password"
      description={
        <p>
          Choose a new password for your account. You&apos;ll be signed out on
          your other devices.
        </p>
      }
      icon={<KeyRound className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {generalError && (
          <p className="text-error-500 text-sm" role="alert">
            {generalError}
          </p>
        )}

        <div>
          <Label htmlFor="resetPassword">
            New password <span className="text-error-500">*</span>
          </Label>
          <PasswordInput
            id="resetPassword"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            error={!!errors.password}
            hint={errors.password?.message}
            {...register("password", {
              onChange: () => {
                if (getValues("passwordConfirmation")) {
                  trigger("passwordConfirmation");
                }
              },
            })}
          />
        </div>

        <div>
          <Label htmlFor="resetPasswordConfirmation">
            Confirm new password <span className="text-error-500">*</span>
          </Label>
          <PasswordInput
            id="resetPasswordConfirmation"
            autoComplete="new-password"
            error={!!errors.passwordConfirmation}
            hint={errors.passwordConfirmation?.message}
            {...register("passwordConfirmation")}
          />
        </div>

        <Button
          type="submit"
          size="sm"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Resetting..." : "Reset password"}
        </Button>
      </Form>
    </AuthPanel>
  );
};
