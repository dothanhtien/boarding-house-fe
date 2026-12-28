import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import {
  PaymentMethod,
  TRANSACTION_REFERENCE_MAX_LENGTH,
} from "@/features/payments/constants";
import {
  DEDUCTION_REASON_MAX_LENGTH,
  DEPOSIT_RETURN_NOTE_MAX_LENGTH,
} from "./constants";

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

const isAmount = (value: string) => AMOUNT_PATTERN.test(value.trim());

export const buildDepositReturnFormSchema = (
  t: AppTranslator,
  maxDeduction?: number,
) =>
  z
    .object({
      deductionAmount: z
        .string()
        .refine(
          (value) => value.trim() !== "",
          t("validation.required", { label: t("depositReturns.deduction") }),
        )
        .refine(
          (value) => value.trim() === "" || !value.trim().startsWith("-"),
          t("depositReturns.errors.deductionNegative"),
        )
        .refine(
          (value) =>
            value.trim() === "" ||
            value.trim().startsWith("-") ||
            isAmount(value),
          t("depositReturns.errors.deductionInvalid"),
        )
        .refine(
          (value) =>
            maxDeduction === undefined ||
            !isAmount(value) ||
            Number(value) <= maxDeduction,
          t("depositReturns.errors.deductionTooHigh"),
        ),
      deductionReason: z.string().refine(
        (value) => value.trim().length <= DEDUCTION_REASON_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.reason"),
          max: DEDUCTION_REASON_MAX_LENGTH,
        }),
      ),
      note: z.string().max(
        DEPOSIT_RETURN_NOTE_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.note"),
          max: DEPOSIT_RETURN_NOTE_MAX_LENGTH,
        }),
      ),
    })
    .superRefine((values, ctx) => {
      if (
        isAmount(values.deductionAmount) &&
        Number(values.deductionAmount) > 0 &&
        !values.deductionReason.trim()
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["deductionReason"],
          message: t("depositReturns.errors.reasonRequired"),
        });
      }
    });

export type DepositReturnFormValues = z.infer<
  ReturnType<typeof buildDepositReturnFormSchema>
>;

export const buildCompleteDepositReturnSchema = (
  amountToReturn: number,
  today: string,
  t: AppTranslator,
) =>
  z
    .object({
      method: z.union([
        z.literal(""),
        z.enum([PaymentMethod.Cash, PaymentMethod.BankTransfer]),
      ]),
      returnedOn: z
        .string()
        .min(
          1,
          t("validation.required", { label: t("depositReturns.returnDate") }),
        )
        .refine(
          (value) => value === "" || value <= today,
          t("depositReturns.errors.returnedInFuture"),
        ),
      transactionReference: z.string().refine(
        (value) => value.trim().length <= TRANSACTION_REFERENCE_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("payments.form.transactionReference"),
          max: TRANSACTION_REFERENCE_MAX_LENGTH,
        }),
      ),
    })
    .superRefine((values, ctx) => {
      if (amountToReturn > 0 && !values.method) {
        ctx.addIssue({
          code: "custom",
          path: ["method"],
          message: t("depositReturns.errors.methodRequired"),
        });
      }
      if (amountToReturn <= 0 && values.method) {
        ctx.addIssue({
          code: "custom",
          path: ["method"],
          message: t("depositReturns.errors.methodNotAllowed"),
        });
      }
      if (
        values.transactionReference.trim() &&
        values.method !== PaymentMethod.BankTransfer
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["transactionReference"],
          message: t("depositReturns.errors.referenceNotAllowed"),
        });
      }
    });

export type CompleteDepositReturnFormValues = z.infer<
  ReturnType<typeof buildCompleteDepositReturnSchema>
>;
