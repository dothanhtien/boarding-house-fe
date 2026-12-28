import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { money } from "@/utils/schemas";

const buildUnitPriceOverrideSchema = (t: AppTranslator) =>
  money(
    t("leaseUtilityServices.price"),
    {
      required: true,
      allowZero: true,
    },
    t,
  );

export const buildQuantitySchema = (t: AppTranslator) =>
  z.string().refine((value) => /^\d+$/.test(value) && Number(value) > 0, {
    message: t("leaseUtilityServices.quantityInvalid"),
  });

export const buildLeaseServicePriceSchema = (t: AppTranslator) =>
  z
    .object({
      useDefault: z.boolean(),
      unitPriceOverride: z.string(),
      quantity: buildQuantitySchema(t),
    })
    .superRefine((values, ctx) => {
      if (values.useDefault) return;

      const result = buildUnitPriceOverrideSchema(t).safeParse(
        values.unitPriceOverride,
      );
      if (!result.success) {
        ctx.addIssue({
          code: "custom",
          message: result.error.issues[0].message,
          path: ["unitPriceOverride"],
        });
      }
    });

export type LeaseServicePriceFormValues = z.infer<
  ReturnType<typeof buildLeaseServicePriceSchema>
>;

export const buildLeaseUtilityServiceSelectionSchema = (t: AppTranslator) =>
  z.object({
    serviceId: z.string().min(1),
    unitPriceOverride: money(
      t("leaseUtilityServices.price"),
      { required: false, allowZero: true },
      t,
    ),
    quantity: buildQuantitySchema(t),
  });

export type LeaseUtilityServiceSelection = z.infer<
  ReturnType<typeof buildLeaseUtilityServiceSelectionSchema>
>;
