import { z } from "zod";
import { type AppTranslator, englishTranslator } from "@/i18n/translator";

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;
const MONEY_PATTERN = /^-?\d+(\.\d{1,2})?$/;

type MoneyOptions = {
  required: boolean;
  allowZero: boolean;
  allowNegative?: boolean;
};

function signMessage(
  t: AppTranslator,
  label: string,
  allowZero: boolean,
  allowNegative: boolean,
) {
  if (allowNegative) return t("validation.money.notZero", { label });
  return allowZero
    ? t("validation.money.notNegative", { label })
    : t("validation.money.positive", { label });
}

export const money = (
  label: string,
  { required, allowZero, allowNegative = false }: MoneyOptions,
  t: AppTranslator = englishTranslator,
) =>
  z
    .string()
    .refine((value) => !required || value !== "", {
      message: t("validation.required", { label }),
    })
    .refine(
      (value) => {
        if (value === "") return true;
        const amount = Number(value);
        if (!Number.isFinite(amount)) return false;
        if (amount === 0) return allowZero;
        return allowNegative || amount > 0;
      },
      { message: signMessage(t, label, allowZero, allowNegative) },
    )
    .refine((value) => value === "" || MONEY_PATTERN.test(value), {
      message: t("validation.money.decimals", { label }),
    });

export const requiredChoice = <T extends z.ZodType<string>>(
  schema: T,
  label: string,
  t: AppTranslator = englishTranslator,
) =>
  z.union([schema, z.literal("")]).refine((value) => value !== "", {
    message: t("validation.required", { label }),
  });

export const password = (t: AppTranslator = englishTranslator) => {
  const label = t("common.fields.password");

  return z
    .string()
    .min(1, t("validation.required", { label }))
    .min(
      PASSWORD_MIN_LENGTH,
      t("validation.password.tooShort", { min: PASSWORD_MIN_LENGTH }),
    )
    .max(
      PASSWORD_MAX_LENGTH,
      t("validation.tooLong", { label, max: PASSWORD_MAX_LENGTH }),
    )
    .refine((value) => !/^\s|\s$/.test(value), {
      message: t("validation.password.edgeSpace"),
    });
};
