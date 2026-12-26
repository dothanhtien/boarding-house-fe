import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { money, requiredChoice } from "@/utils/schemas";
import {
  UTILITY_SERVICE_NAME_MAX_LENGTH,
  UTILITY_SERVICE_UNIT_MAX_LENGTH,
  UtilityBillingMethod,
  UtilityType,
} from "./constants";

const buildUtilityServiceShape = (t: AppTranslator) => ({
  name: z
    .string()
    .trim()
    .min(1, t("validation.required", { label: t("common.fields.name") }))
    .max(
      UTILITY_SERVICE_NAME_MAX_LENGTH,
      t("validation.tooLong", {
        label: t("common.fields.name"),
        max: UTILITY_SERVICE_NAME_MAX_LENGTH,
      }),
    ),
  unit: z
    .string()
    .trim()
    .min(1, t("validation.required", { label: t("utilityServices.unit") }))
    .max(
      UTILITY_SERVICE_UNIT_MAX_LENGTH,
      t("validation.tooLong", {
        label: t("utilityServices.unit"),
        max: UTILITY_SERVICE_UNIT_MAX_LENGTH,
      }),
    ),
  defaultUnitPrice: money(
    t("utilityServices.defaultPrice"),
    {
      required: true,
      allowZero: true,
    },
    t,
  ),
});

export const buildCreateUtilityServiceSchema = (t: AppTranslator) =>
  z.object({
    ...buildUtilityServiceShape(t),
    type: requiredChoice(z.enum(UtilityType), t("common.fields.type"), t),
    billingMethod: requiredChoice(
      z.enum(UtilityBillingMethod),
      t("utilityServices.billingMethodLabel"),
      t,
    ),
  });

export type CreateUtilityServiceFormValues = z.infer<
  ReturnType<typeof buildCreateUtilityServiceSchema>
>;

export const buildUpdateUtilityServiceSchema = (t: AppTranslator) =>
  z.object({
    ...buildUtilityServiceShape(t),
    type: requiredChoice(z.enum(UtilityType), t("common.fields.type"), t).pipe(
      z.enum(UtilityType),
    ),
    billingMethod: requiredChoice(
      z.enum(UtilityBillingMethod),
      t("utilityServices.billingMethodLabel"),
      t,
    ).pipe(z.enum(UtilityBillingMethod)),
  });

export type UpdateUtilityServiceFormValues = z.infer<
  ReturnType<typeof buildUpdateUtilityServiceSchema>
>;
