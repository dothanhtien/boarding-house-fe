import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { password } from "@/utils/schemas";
import { isValidEmail, normalizeEmail } from "@/utils/email";
import { isValidPhone, normalizePhone } from "@/utils/phone";

export const buildCreateTenantSchema = (t: AppTranslator) =>
  z
    .object({
      fullName: z
        .string()
        .trim()
        .min(
          1,
          t("validation.required", { label: t("common.fields.fullName") }),
        )
        .max(
          255,
          t("validation.tooLong", {
            label: t("common.fields.fullName"),
            max: 255,
          }),
        ),
      phone: z
        .string()
        .trim()
        .refine(
          (value) => value === "" || isValidPhone(normalizePhone(value)),
          {
            message: t("validation.phoneInvalid"),
          },
        ),
      email: z
        .string()
        .trim()
        .max(
          255,
          t("validation.tooLong", {
            label: t("common.fields.email"),
            max: 255,
          }),
        )
        .refine(
          (value) => value === "" || isValidEmail(normalizeEmail(value)),
          {
            message: t("validation.emailInvalid"),
          },
        ),
      password: password(t),
      passwordConfirmation: z.string().min(
        1,
        t("validation.required", {
          label: t("common.fields.passwordConfirmation"),
        }),
      ),
    })
    .refine((data) => data.phone.trim() !== "" || data.email.trim() !== "", {
      message: t("validation.emailOrPhoneRequired"),
      path: ["phone"],
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: t("validation.password.notMatching"),
      path: ["passwordConfirmation"],
    });

export type CreateTenantFormValues = z.infer<
  ReturnType<typeof buildCreateTenantSchema>
>;
