import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import {
  GATEWAY_ACCESS_KEY_MAX_LENGTH,
  GATEWAY_SECRET_MAX_LENGTH,
  MERCHANT_CODE_MAX_LENGTH,
} from "./constants";
import type { UpsertOrganizationPaymentGatewayPayload } from "./types";

export const createPaymentGatewaySchema = (
  {
    requireSecret,
    requireAccessKey,
  }: {
    requireSecret: boolean;
    requireAccessKey: boolean;
  },
  t: AppTranslator,
) =>
  z.object({
    merchantCode: z
      .string()
      .trim()
      .min(
        1,
        t("validation.required", { label: t("paymentGateways.merchantCode") }),
      )
      .max(
        MERCHANT_CODE_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("paymentGateways.merchantCode"),
          max: MERCHANT_CODE_MAX_LENGTH,
        }),
      ),
    accessKey: z
      .string()
      .trim()
      .max(
        GATEWAY_ACCESS_KEY_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("paymentGateways.accessKey"),
          max: GATEWAY_ACCESS_KEY_MAX_LENGTH,
        }),
      )
      .refine((value) => !requireAccessKey || value.length > 0, {
        message: t("validation.required", {
          label: t("paymentGateways.accessKey"),
        }),
      }),
    secret: z
      .string()
      .max(
        GATEWAY_SECRET_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("paymentGateways.secretKey"),
          max: GATEWAY_SECRET_MAX_LENGTH,
        }),
      )
      .refine((value) => !requireSecret || value.length > 0, {
        message: t("validation.required", {
          label: t("paymentGateways.secretKey"),
        }),
      })
      .refine((value) => value === value.trim(), {
        message: t("paymentGateways.secretEdgeSpace"),
      }),
    isActive: z.boolean(),
  });

export type PaymentGatewayFormValues = z.infer<
  ReturnType<typeof createPaymentGatewaySchema>
>;

export function toUpsertPaymentGatewayPayload(
  values: PaymentGatewayFormValues,
  { includeAccessKey }: { includeAccessKey: boolean },
): UpsertOrganizationPaymentGatewayPayload {
  const payload: UpsertOrganizationPaymentGatewayPayload = {
    merchantCode: values.merchantCode.trim(),
    isActive: values.isActive,
  };
  if (includeAccessKey) payload.accessKey = values.accessKey.trim();
  if (values.secret) payload.secret = values.secret;
  return payload;
}
