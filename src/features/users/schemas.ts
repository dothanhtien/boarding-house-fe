import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { password } from "@/utils/schemas";

const buildEmailField = (t: AppTranslator) =>
  z
    .string()
    .trim()
    .max(
      255,
      t("validation.tooLong", { label: t("common.fields.email"), max: 255 }),
    )
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      t("validation.emailInvalid"),
    );

const buildPhoneField = (t: AppTranslator) =>
  z
    .string()
    .trim()
    .max(
      20,
      t("validation.tooLong", { label: t("common.fields.phone"), max: 20 }),
    )
    .regex(/^(\+?\d+)?$/, t("validation.phoneDigits"));

const requireContact =
  (t: AppTranslator) =>
  (data: { email: string; phone: string }, ctx: z.RefinementCtx) => {
    if (data.email !== "" || data.phone !== "") return;

    for (const path of ["email", "phone"]) {
      ctx.addIssue({
        code: "custom",
        message: t("validation.emailOrPhoneRequired"),
        path: [path],
      });
    }
  };

export const buildCreateUserSchema = (t: AppTranslator) =>
  z
    .object({
      email: buildEmailField(t),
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
      phone: buildPhoneField(t),
      password: password(t),
      passwordConfirmation: z.string().min(
        1,
        t("validation.required", {
          label: t("common.fields.passwordConfirmation"),
        }),
      ),
      platformRoleId: z.string(),
    })
    .superRefine(requireContact(t))
    .refine((data) => data.password === data.passwordConfirmation, {
      message: t("validation.password.notMatching"),
      path: ["passwordConfirmation"],
    });

export type CreateUserFormValues = z.infer<
  ReturnType<typeof buildCreateUserSchema>
>;

export const buildUpdateUserSchema = (t: AppTranslator) =>
  z
    .object({
      email: buildEmailField(t),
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
      phone: buildPhoneField(t),
      isActive: z.boolean(),
    })
    .superRefine(requireContact(t));

export type UpdateUserFormValues = z.infer<
  ReturnType<typeof buildUpdateUserSchema>
>;
