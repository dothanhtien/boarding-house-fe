import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { password } from "@/utils/schemas";
import { isValidEmail, normalizeEmail } from "@/utils/email";
import { isValidPhone, normalizePhone } from "@/utils/phone";

const TEXT_MAX_LENGTH = 255;

const emailField = (t: AppTranslator) =>
  z
    .string()
    .trim()
    .max(
      TEXT_MAX_LENGTH,
      t("validation.tooLong", {
        label: t("common.fields.email"),
        max: TEXT_MAX_LENGTH,
      }),
    )
    .refine((value) => value === "" || isValidEmail(normalizeEmail(value)), {
      message: t("validation.emailInvalid"),
    });

const requiredEmailField = (t: AppTranslator) =>
  emailField(t).refine((value) => value !== "", {
    message: t("validation.required", { label: t("common.fields.email") }),
  });

const fullNameField = (t: AppTranslator) => {
  const label = t("common.fields.fullName");

  return z
    .string()
    .trim()
    .min(1, t("validation.required", { label }))
    .max(
      TEXT_MAX_LENGTH,
      t("validation.tooLong", { label, max: TEXT_MAX_LENGTH }),
    );
};

const passwordConfirmationField = (t: AppTranslator) =>
  z.string().min(
    1,
    t("validation.required", {
      label: t("common.fields.passwordConfirmation"),
    }),
  );

export const buildSignUpSchema = (t: AppTranslator) =>
  z
    .object({
      fullName: fullNameField(t),
      email: emailField(t),
      phone: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || isValidPhone(normalizePhone(value)),
          { message: t("validation.phoneInvalid") },
        ),
      password: password(t),
      passwordConfirmation: passwordConfirmationField(t),
    })
    .refine((data) => data.email !== "" || data.phone !== "", {
      message: t("validation.emailOrPhoneRequired"),
      path: ["email"],
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: t("validation.password.notMatching"),
      path: ["passwordConfirmation"],
    });

export type SignUpFormValues = z.infer<ReturnType<typeof buildSignUpSchema>>;

export const buildResendVerificationSchema = (t: AppTranslator) =>
  z.object({ email: requiredEmailField(t) });

export type ResendVerificationFormValues = z.infer<
  ReturnType<typeof buildResendVerificationSchema>
>;

export const buildForgotPasswordSchema = (t: AppTranslator) =>
  z.object({ email: requiredEmailField(t) });

export type ForgotPasswordFormValues = z.infer<
  ReturnType<typeof buildForgotPasswordSchema>
>;

export const buildResetPasswordSchema = (t: AppTranslator) =>
  z
    .object({
      password: password(t),
      passwordConfirmation: passwordConfirmationField(t),
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: t("validation.password.notMatching"),
      path: ["passwordConfirmation"],
    });

export type ResetPasswordFormValues = z.infer<
  ReturnType<typeof buildResetPasswordSchema>
>;

export const buildChangePasswordSchema = (t: AppTranslator) =>
  z
    .object({
      currentPassword: z.string().min(
        1,
        t("validation.required", {
          label: t("common.fields.currentPassword"),
        }),
      ),
      newPassword: password(t),
      newPasswordConfirmation: passwordConfirmationField(t),
    })
    .refine((data) => data.newPassword !== data.currentPassword, {
      message: t("validation.password.sameAsCurrent"),
      path: ["newPassword"],
    })
    .refine((data) => data.newPassword === data.newPasswordConfirmation, {
      message: t("validation.password.notMatching"),
      path: ["newPasswordConfirmation"],
    });

export type ChangePasswordFormValues = z.infer<
  ReturnType<typeof buildChangePasswordSchema>
>;

export const buildUpdateProfileSchema = (t: AppTranslator) =>
  z.object({ fullName: fullNameField(t) });

export type UpdateProfileFormValues = z.infer<
  ReturnType<typeof buildUpdateProfileSchema>
>;
