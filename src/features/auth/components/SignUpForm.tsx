"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { PasswordInput } from "@/components/form/input/PasswordInput";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useRevalidateOnLocaleChange } from "@/i18n/useRevalidateOnLocaleChange";
import type { ApiError } from "@/lib/axios";
import { normalizeEmail } from "@/utils/email";
import { applyApiFormErrors } from "@/utils/formErrors";
import { normalizePhone } from "@/utils/phone";
import { useRegister } from "../mutations";
import { buildSignUpSchema, type SignUpFormValues } from "../schemas";
import { AuthPanel } from "./AuthPanel";

export const SignUpForm: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const [generalError, setGeneralError] = useState<ApiError | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const registerMutation = useRegister();
  const isSubmitting = registerMutation.isPending || isRedirecting;
  const schema = useLocalizedSchema(buildSignUpSchema);
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      passwordConfirmation: "",
    },
    mode: "all",
  });
  useRevalidateOnLocaleChange({ errors, trigger });

  const onSubmit = (values: SignUpFormValues) => {
    setGeneralError(null);
    const email = values.email ? normalizeEmail(values.email) : undefined;
    const phone = values.phone ? normalizePhone(values.phone) : undefined;

    registerMutation.mutate(
      {
        fullName: values.fullName.trim(),
        email,
        phone,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
      },
      {
        onSuccess: (user) => {
          setIsRedirecting(true);
          if (user.awaitingEmailVerification) {
            router.push(
              ROUTES.checkEmail({ email: user.email ?? email, sent: true }),
            );
            return;
          }
          toast.success(t("auth.signUp.success"));
          router.push(ROUTES.signInWith({ identifier: email ?? phone }));
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            error,
            ["fullName", "email", "phone", "password", "passwordConfirmation"],
            setError,
            (message) => setGeneralError({ ...error, message }),
          );
        },
      },
    );
  };

  return (
    <AuthPanel
      title={t("auth.signUp.title")}
      description={<p>{t("auth.signUp.description")}</p>}
    >
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {generalError && (
          <p className="text-error-500 text-sm" role="alert">
            {localizeApiError(generalError).message}
          </p>
        )}

        <div>
          <Label htmlFor="signUpFullName">
            {t("common.fields.fullName")}{" "}
            <span className="text-error-500">*</span>
          </Label>
          <Input
            id="signUpFullName"
            type="text"
            autoComplete="name"
            placeholder={t("auth.signUp.fullNamePlaceholder")}
            error={!!errors.fullName}
            hint={errors.fullName?.message}
            {...register("fullName")}
          />
        </div>

        <div>
          <Label htmlFor="signUpEmail">{t("common.fields.email")}</Label>
          <Input
            id="signUpEmail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={!!errors.email}
            hint={errors.email?.message ?? t("auth.signUp.emailHint")}
            {...register("email", { deps: ["phone"] })}
          />
        </div>

        <div>
          <Label htmlFor="signUpPhone">{t("common.fields.phone")}</Label>
          <Input
            id="signUpPhone"
            type="tel"
            autoComplete="tel"
            placeholder="0901234567"
            error={!!errors.phone}
            hint={errors.phone?.message}
            {...register("phone", { deps: ["email"] })}
          />
        </div>

        <div>
          <Label htmlFor="signUpPassword">
            {t("common.fields.password")}{" "}
            <span className="text-error-500">*</span>
          </Label>
          <PasswordInput
            id="signUpPassword"
            autoComplete="new-password"
            placeholder={t("auth.passwordPlaceholder")}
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
          <Label htmlFor="signUpPasswordConfirmation">
            {t("auth.signUp.confirmPassword")}{" "}
            <span className="text-error-500">*</span>
          </Label>
          <PasswordInput
            id="signUpPasswordConfirmation"
            autoComplete="new-password"
            error={!!errors.passwordConfirmation}
            hint={errors.passwordConfirmation?.message}
            {...register("passwordConfirmation")}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          size="sm"
          disabled={isSubmitting}
        >
          {isSubmitting ? t("auth.signUp.submitting") : t("auth.signUp.submit")}
        </Button>
      </Form>

      <p className="mt-5 text-center text-sm text-gray-700 sm:text-start dark:text-gray-400">
        {t.rich("auth.signUp.haveAccount", {
          link: (chunks) => (
            <Link
              href={ROUTES.signIn}
              className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </AuthPanel>
  );
};
