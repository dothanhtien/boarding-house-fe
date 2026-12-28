"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useRevalidateOnLocaleChange } from "@/i18n/useRevalidateOnLocaleChange";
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

const InvalidLink: React.FC = () => {
  const t = useTranslations();

  return (
    <AuthPanel
      title={t("auth.invalidLinkTitle")}
      description={
        <p>
          {t("auth.resetPassword.invalidLink", {
            lifetime: formatRetryAfter(
              PASSWORD_RESET_LINK_LIFETIME_MINUTES * 60,
              t,
            ),
          })}
        </p>
      }
      icon={<CircleX className="text-error-500 h-10 w-10" aria-hidden />}
    >
      <Link
        href={ROUTES.forgotPassword()}
        className="bg-brand-500 shadow-theme-xs hover:bg-brand-600 inline-flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-medium text-white transition"
      >
        {t("auth.resetPassword.requestNewLink")}
      </Link>
      <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
        {t.rich("auth.rememberedIt", {
          link: (chunks) => (
            <Link href={ROUTES.signIn} className={linkClassName}>
              {chunks}
            </Link>
          ),
        })}
      </p>
    </AuthPanel>
  );
};

interface ResetPasswordViewProps {
  /** `?token=` from the link in the email. */
  token?: string;
}

export const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({
  token: rawToken,
}) => {
  const t = useTranslations("auth");
  const localizeApiError = useLocalizeApiError();
  const token = rawToken?.trim() ?? "";
  const router = useRouter();
  const [isInvalid, setIsInvalid] = useState(false);
  const [generalError, setGeneralError] = useState<ApiError | null>(null);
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
  useRevalidateOnLocaleChange({ errors, trigger });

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
            (message) => setGeneralError({ ...error, message }),
          );
        },
      },
    );
  };

  return (
    <AuthPanel
      title={t("resetPassword.title")}
      description={<p>{t("resetPassword.description")}</p>}
      icon={<KeyRound className="text-brand-500 h-10 w-10" aria-hidden />}
    >
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {generalError && (
          <p className="text-error-500 text-sm" role="alert">
            {localizeApiError(generalError).message}
          </p>
        )}

        <div>
          <Label htmlFor="resetPassword">
            {t("newPassword")} <span className="text-error-500">*</span>
          </Label>
          <PasswordInput
            id="resetPassword"
            autoComplete="new-password"
            placeholder={t("passwordPlaceholder")}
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
            {t("confirmNewPassword")} <span className="text-error-500">*</span>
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
          {isSubmitting
            ? t("resetPassword.submitting")
            : t("resetPassword.submit")}
        </Button>
      </Form>
    </AuthPanel>
  );
};
