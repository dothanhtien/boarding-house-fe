import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { isValidVietQrAccountNumber } from "@/features/vietqr/utils";
import {
  INVOICE_REMINDER_MAX_DAYS,
  INVOICE_REMINDER_MIN_DAYS,
} from "./constants";

const buildOrganizationBaseSchema = (t: AppTranslator) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("common.fields.name") }))
      .max(
        255,
        t("validation.tooLong", { label: t("common.fields.name"), max: 255 }),
      ),
    taxCode: z
      .string()
      .trim()
      .max(
        20,
        t("validation.tooLong", { label: t("organizations.taxCode"), max: 20 }),
      ),
    phone: z
      .string()
      .trim()
      .max(
        20,
        t("validation.tooLong", { label: t("common.fields.phone"), max: 20 }),
      )
      .refine((value) => value === "" || /^\+?\d+$/.test(value), {
        message: t("validation.phoneDigits"),
      }),
    email: z
      .string()
      .trim()
      .max(
        255,
        t("validation.tooLong", { label: t("common.fields.email"), max: 255 }),
      )
      .refine(
        (value) => value === "" || z.string().email().safeParse(value).success,
        {
          message: t("validation.emailInvalid"),
        },
      ),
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
  });

export const buildCreateOrganizationSchema = (t: AppTranslator) =>
  buildOrganizationBaseSchema(t).extend({
    ownerId: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("organizations.owner") })),
  });

export type CreateOrganizationFormValues = z.infer<
  ReturnType<typeof buildCreateOrganizationSchema>
>;

export const buildUpdateOrganizationSchema = (t: AppTranslator) =>
  buildOrganizationBaseSchema(t).extend({
    ownerId: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("organizations.owner") })),
    keepPreviousOwnerAsStaff: z.boolean(),
    isActive: z.boolean(),
  });

export type UpdateOrganizationFormValues = z.infer<
  ReturnType<typeof buildUpdateOrganizationSchema>
>;

export const buildOrganizationSettingsSchema = (t: AppTranslator) =>
  z
    .object({
      defaultBillingDay: z
        .string()
        .refine((value) => value === "" || /^\d+$/.test(value), {
          message: t("billingSettings.errors.billingDayInteger"),
        })
        .refine(
          (value) =>
            value === "" || (Number(value) >= 1 && Number(value) <= 28),
          { message: t("billingSettings.errors.billingDayRange") },
        ),
      lateFeeType: z.enum(["", "percent", "fixed"]),
      lateFeeValue: z.string().refine((value) => {
        if (value === "") return true;
        return !Number.isNaN(Number(value));
      }, t("organizations.errors.lateFeeNumber")),
      lateFeeGraceDays: z
        .string()
        .refine((value) => value === "" || /^\d+$/.test(value), {
          message: t("organizations.errors.graceDaysNegative"),
        }),
      vatRate: z
        .string()
        .refine((value) => value === "" || !Number.isNaN(Number(value)), {
          message: t("organizations.errors.vatNumber"),
        })
        .refine(
          (value) =>
            value === "" || (Number(value) >= 0 && Number(value) <= 100),
          { message: t("organizations.errors.vatRange") },
        ),
      bankAccountNumber: z.string().max(
        50,
        t("validation.tooLong", {
          label: t("organizations.settings.bankAccountNumber"),
          max: 50,
        }),
      ),
      bankName: z.string().max(
        100,
        t("validation.tooLong", {
          label: t("organizations.settings.bankName"),
          max: 100,
        }),
      ),
      bankAccountName: z.string().max(
        100,
        t("validation.tooLong", {
          label: t("organizations.settings.bankAccountName"),
          max: 100,
        }),
      ),
      bankBin: z.string(),
      autoGenerateInvoices: z.boolean(),
      autoSendInvoices: z.boolean(),
      invoiceReminderDaysBefore: z
        .string()
        .refine(
          (value) =>
            value === "" ||
            (/^\d+$/.test(value) &&
              Number(value) >= INVOICE_REMINDER_MIN_DAYS &&
              Number(value) <= INVOICE_REMINDER_MAX_DAYS),
          {
            message: t("organizations.errors.reminderDaysRange", {
              min: INVOICE_REMINDER_MIN_DAYS,
              max: INVOICE_REMINDER_MAX_DAYS,
            }),
          },
        ),
    })
    .refine(
      (data) => (data.lateFeeType === "") === (data.lateFeeValue === ""),
      {
        message: t("billingSettings.errors.lateFeeIncomplete"),
        path: ["lateFeeValue"],
      },
    )
    .refine(
      (data) =>
        !data.bankBin ||
        isValidVietQrAccountNumber(data.bankAccountNumber.trim()),
      {
        message: t("organizations.errors.accountNumberInvalid"),
        path: ["bankAccountNumber"],
      },
    );

export type OrganizationSettingsFormValues = z.infer<
  ReturnType<typeof buildOrganizationSettingsSchema>
>;

export const buildAddOrganizationMemberSchema = (t: AppTranslator) =>
  z.object({
    userId: z.string().trim().min(1, t("organizations.errors.userRequired")),
  });

export type AddOrganizationMemberFormValues = z.infer<
  ReturnType<typeof buildAddOrganizationMemberSchema>
>;
