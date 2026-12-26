import type { AppTranslator } from "@/i18n/translator";
import { z } from "zod";

const buildPropertyBaseSchema = (t: AppTranslator) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("common.fields.name") }))
      .max(
        255,
        t("validation.tooLong", { label: t("common.fields.name"), max: 255 }),
      ),
    description: z.string(),
    province: z
      .string()
      .trim()
      .max(
        100,
        t("validation.tooLong", {
          label: t("common.fields.province"),
          max: 100,
        }),
      ),
    district: z
      .string()
      .trim()
      .max(
        100,
        t("validation.tooLong", {
          label: t("common.fields.district"),
          max: 100,
        }),
      ),
    ward: z
      .string()
      .trim()
      .max(
        100,
        t("validation.tooLong", { label: t("common.fields.ward"), max: 100 }),
      ),
    address: z.string(),
    defaultBillingDay: z
      .string()
      .refine((value) => value === "" || /^\d+$/.test(value), {
        message: t("billingSettings.errors.billingDayInteger"),
      })
      .refine(
        (value) => value === "" || (Number(value) >= 1 && Number(value) <= 28),
        { message: t("billingSettings.errors.billingDayRange") },
      ),
    lateFeeType: z.enum(["", "percent", "fixed"]),
    lateFeeValue: z.string().refine((value) => {
      if (value === "") return true;
      return !Number.isNaN(Number(value)) && Number(value) >= 0;
    }, t("billingSettings.errors.lateFeeNotNegative")),
    lateFeeGraceDays: z
      .string()
      .refine((value) => value === "" || /^\d+$/.test(value), {
        message: t("billingSettings.errors.graceDaysInvalid"),
      }),
  });

const lateFeePercentRefinement = (data: {
  lateFeeType: string;
  lateFeeValue: string;
}) => {
  if (data.lateFeeType !== "percent" || data.lateFeeValue === "") return true;
  return Number(data.lateFeeValue) <= 100;
};

export const buildCreatePropertySchema = (t: AppTranslator) =>
  buildPropertyBaseSchema(t)
    .refine(
      (data) => (data.lateFeeType === "") === (data.lateFeeValue === ""),
      {
        message: t("billingSettings.errors.lateFeeIncomplete"),
        path: ["lateFeeValue"],
      },
    )
    .refine(lateFeePercentRefinement, {
      message: t("billingSettings.errors.percentTooHigh"),
      path: ["lateFeeValue"],
    });

export type CreatePropertyFormValues = z.infer<
  ReturnType<typeof buildCreatePropertySchema>
>;

export const buildUpdatePropertySchema = (t: AppTranslator) =>
  buildPropertyBaseSchema(t)
    .extend({
      isActive: z.boolean(),
    })
    .refine(
      (data) => (data.lateFeeType === "") === (data.lateFeeValue === ""),
      {
        message: t("billingSettings.errors.lateFeeIncomplete"),
        path: ["lateFeeValue"],
      },
    )
    .refine(lateFeePercentRefinement, {
      message: t("billingSettings.errors.percentTooHigh"),
      path: ["lateFeeValue"],
    });

export type UpdatePropertyFormValues = z.infer<
  ReturnType<typeof buildUpdatePropertySchema>
>;
