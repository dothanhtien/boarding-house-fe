import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import {
  OTHER_PAYER,
  PAYER_NAME_MAX_LENGTH,
  PAYMENT_NOTE_MAX_LENGTH,
  PaymentMethod,
  TRANSACTION_REFERENCE_MAX_LENGTH,
  VOID_REASON_MAX_LENGTH,
} from "./constants";

export const buildRecordPaymentSchema = (
  maxAmount: number,
  today: string,
  t: AppTranslator,
) =>
  z
    .object({
      amount: z
        .string()
        .refine(
          (value) => value.trim() !== "",
          t("validation.required", { label: t("payments.amount") }),
        )
        .refine(
          (value) => value.trim() === "" || /^\d+$/.test(value.trim()),
          t("payments.errors.amountInteger"),
        )
        .refine(
          (value) => !/^\d+$/.test(value.trim()) || Number(value) > 0,
          t("payments.errors.amountPositive"),
        )
        .refine(
          (value) => !/^\d+$/.test(value.trim()) || Number(value) <= maxAmount,
          t("payments.errors.amountTooHigh"),
        ),
      method: z.enum([PaymentMethod.Cash, PaymentMethod.BankTransfer]),
      receivedOn: z
        .string()
        .min(1, t("validation.required", { label: t("payments.receivedOn") }))
        .refine(
          (value) => value === "" || value <= today,
          t("payments.errors.receivedInFuture"),
        ),
      payer: z.string(),
      payerNameOverride: z.string(),
      transactionReference: z.string(),
      note: z.string().max(
        PAYMENT_NOTE_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.note"),
          max: PAYMENT_NOTE_MAX_LENGTH,
        }),
      ),
      confirm: z.boolean(),
    })
    .superRefine((values, ctx) => {
      if (values.payer === OTHER_PAYER) {
        const payerName = values.payerNameOverride.trim();
        if (!payerName) {
          ctx.addIssue({
            code: "custom",
            path: ["payerNameOverride"],
            message: t("validation.required", {
              label: t("payments.form.payerName"),
            }),
          });
        } else if (payerName.length > PAYER_NAME_MAX_LENGTH) {
          ctx.addIssue({
            code: "custom",
            path: ["payerNameOverride"],
            message: t("validation.tooLong", {
              label: t("payments.form.payerName"),
              max: PAYER_NAME_MAX_LENGTH,
            }),
          });
        }
      }

      if (
        values.method === PaymentMethod.BankTransfer &&
        values.transactionReference.trim().length >
          TRANSACTION_REFERENCE_MAX_LENGTH
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["transactionReference"],
          message: t("validation.tooLong", {
            label: t("payments.form.transactionReference"),
            max: TRANSACTION_REFERENCE_MAX_LENGTH,
          }),
        });
      }
    });

export type RecordPaymentFormValues = z.infer<
  ReturnType<typeof buildRecordPaymentSchema>
>;

export const buildVoidPaymentSchema = (t: AppTranslator) =>
  z.object({
    reason: z
      .string()
      .refine(
        (value) => value.trim() !== "",
        t("validation.required", { label: t("common.fields.reason") }),
      )
      .refine(
        (value) => value.trim().length <= VOID_REASON_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.reason"),
          max: VOID_REASON_MAX_LENGTH,
        }),
      ),
  });

export type VoidPaymentFormValues = z.infer<
  ReturnType<typeof buildVoidPaymentSchema>
>;
