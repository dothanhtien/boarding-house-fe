import { z } from "zod";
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

export const buildDepositReturnFormSchema = (maxDeduction?: number) =>
  z
    .object({
      deductionAmount: z
        .string()
        .refine((value) => value.trim() !== "", "Deduction is required")
        .refine(
          (value) => value.trim() === "" || !value.trim().startsWith("-"),
          "Deduction must not be negative",
        )
        .refine(
          (value) =>
            value.trim() === "" ||
            value.trim().startsWith("-") ||
            isAmount(value),
          "Deduction must be a number with at most 2 decimal places",
        )
        .refine(
          (value) =>
            maxDeduction === undefined ||
            !isAmount(value) ||
            Number(value) <= maxDeduction,
          "Deduction must not exceed the collected deposit",
        ),
      deductionReason: z
        .string()
        .refine(
          (value) => value.trim().length <= DEDUCTION_REASON_MAX_LENGTH,
          `Reason must not exceed ${DEDUCTION_REASON_MAX_LENGTH} characters`,
        ),
      note: z
        .string()
        .max(
          DEPOSIT_RETURN_NOTE_MAX_LENGTH,
          `Note must not exceed ${DEPOSIT_RETURN_NOTE_MAX_LENGTH} characters`,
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
          message: "Reason is required when part of the deposit is deducted",
        });
      }
    });

export type DepositReturnFormValues = z.infer<
  ReturnType<typeof buildDepositReturnFormSchema>
>;

export const buildCompleteDepositReturnSchema = (
  amountToReturn: number,
  today: string,
) =>
  z
    .object({
      method: z.union([
        z.literal(""),
        z.enum([PaymentMethod.Cash, PaymentMethod.BankTransfer]),
      ]),
      returnedOn: z
        .string()
        .min(1, "Return date is required")
        .refine(
          (value) => value === "" || value <= today,
          "Return date must not be in the future",
        ),
      transactionReference: z
        .string()
        .refine(
          (value) => value.trim().length <= TRANSACTION_REFERENCE_MAX_LENGTH,
          `Transaction reference must not exceed ${TRANSACTION_REFERENCE_MAX_LENGTH} characters`,
        ),
    })
    .superRefine((values, ctx) => {
      if (amountToReturn > 0 && !values.method) {
        ctx.addIssue({
          code: "custom",
          path: ["method"],
          message: "Method is required when part of the deposit is returned",
        });
      }
      if (amountToReturn <= 0 && values.method) {
        ctx.addIssue({
          code: "custom",
          path: ["method"],
          message: "Nothing is returned: leave the method empty",
        });
      }
      if (
        values.transactionReference.trim() &&
        values.method !== PaymentMethod.BankTransfer
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["transactionReference"],
          message: "A transaction reference is only kept for bank transfers",
        });
      }
    });

export type CompleteDepositReturnFormValues = z.infer<
  ReturnType<typeof buildCompleteDepositReturnSchema>
>;
