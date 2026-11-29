import { z } from "zod";
import {
  GATEWAY_ACCESS_KEY_MAX_LENGTH,
  GATEWAY_SECRET_MAX_LENGTH,
  MERCHANT_CODE_MAX_LENGTH,
} from "./constants";
import type { UpsertOrganizationPaymentGatewayPayload } from "./types";

export const createPaymentGatewaySchema = ({
  requireSecret,
  requireAccessKey,
}: {
  requireSecret: boolean;
  requireAccessKey: boolean;
}) =>
  z.object({
    merchantCode: z
      .string()
      .trim()
      .min(1, "Merchant code is required")
      .max(
        MERCHANT_CODE_MAX_LENGTH,
        `Merchant code exceeds ${MERCHANT_CODE_MAX_LENGTH} characters`,
      ),
    accessKey: z
      .string()
      .trim()
      .max(
        GATEWAY_ACCESS_KEY_MAX_LENGTH,
        `Access key exceeds ${GATEWAY_ACCESS_KEY_MAX_LENGTH} characters`,
      )
      .refine((value) => !requireAccessKey || value.length > 0, {
        message: "Access key is required",
      }),
    secret: z
      .string()
      .max(
        GATEWAY_SECRET_MAX_LENGTH,
        `Secret exceeds ${GATEWAY_SECRET_MAX_LENGTH} characters`,
      )
      .refine((value) => !requireSecret || value.length > 0, {
        message: "Secret is required",
      })
      .refine((value) => value === value.trim(), {
        message: "Secret must not start or end with spaces",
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
