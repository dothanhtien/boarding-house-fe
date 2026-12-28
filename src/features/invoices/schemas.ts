import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { money } from "@/utils/schemas";
import {
  INVOICE_CANCEL_REASON_MAX_LENGTH,
  INVOICE_DISCOUNT_REASON_MAX_LENGTH,
  INVOICE_ITEM_DESCRIPTION_MAX_LENGTH,
  INVOICE_MAX_CUSTOM_ITEMS,
  INVOICE_NOTES_MAX_LENGTH,
} from "./constants";

const QUANTITY_PATTERN = /^\d+(\.\d{1,2})?$/;

const buildQuantitySchema = (t: AppTranslator) =>
  z
    .string()
    .refine((value) => value.trim() !== "", {
      message: t("validation.required", { label: t("common.fields.quantity") }),
    })
    .refine(
      (value) => value.trim() === "" || Number(value) > 0,
      t("invoices.errors.quantityPositive"),
    )
    .refine(
      (value) => value.trim() === "" || QUANTITY_PATTERN.test(value.trim()),
      t("invoices.errors.quantityDecimals"),
    );

const buildUnitPriceSchema = (t: AppTranslator) =>
  money(
    t("invoices.lines.unitPrice"),
    {
      required: true,
      allowZero: false,
      allowNegative: true,
    },
    t,
  );

const buildDescriptionSchema = (t: AppTranslator) =>
  z
    .string()
    .refine(
      (value) => value.trim() !== "",
      t("validation.required", { label: t("common.fields.description") }),
    )
    .refine(
      (value) => value.trim().length <= INVOICE_ITEM_DESCRIPTION_MAX_LENGTH,
      t("validation.tooLong", {
        label: t("common.fields.description"),
        max: INVOICE_ITEM_DESCRIPTION_MAX_LENGTH,
      }),
    );

export const customItemSchema = z.object({
  itemId: z.string().optional(),
  description: z.string(),
  quantity: z.string(),
  unitPrice: z.string(),
});

export type CustomItemFormValue = z.infer<typeof customItemSchema>;

export const EMPTY_CUSTOM_ITEM: CustomItemFormValue = {
  description: "",
  quantity: "1",
  unitPrice: "",
};

export const isBlankCustomItem = (item: CustomItemFormValue) =>
  !item.itemId &&
  item.description.trim() === "" &&
  item.unitPrice.trim() === "" &&
  (item.quantity.trim() === "" || item.quantity.trim() === "1");

const buildCustomItemsSchema = (t: AppTranslator) =>
  z
    .array(customItemSchema)
    .max(
      INVOICE_MAX_CUSTOM_ITEMS,
      t("invoices.errors.tooManyItems", { max: INVOICE_MAX_CUSTOM_ITEMS }),
    )
    .superRefine((items, ctx) => {
      items.forEach((item, index) => {
        if (isBlankCustomItem(item)) return;
        const fields = {
          description: buildDescriptionSchema(t),
          quantity: buildQuantitySchema(t),
          unitPrice: buildUnitPriceSchema(t),
        } as const;
        for (const [field, schema] of Object.entries(fields)) {
          const result = schema.safeParse(item[field as keyof typeof fields]);
          if (!result.success) {
            ctx.addIssue({
              code: "custom",
              path: [index, field],
              message: result.error.issues[0].message,
            });
          }
        }
      });
    });

const buildDiscountShape = (t: AppTranslator) => ({
  discountAmount: money(
    t("invoices.totals.discount"),
    { required: false, allowZero: true },
    t,
  ),
  discountReason: z.string().max(
    INVOICE_DISCOUNT_REASON_MAX_LENGTH,
    t("validation.tooLong", {
      label: t("invoices.form.discountReason"),
      max: INVOICE_DISCOUNT_REASON_MAX_LENGTH,
    }),
  ),
  notes: z.string().max(
    INVOICE_NOTES_MAX_LENGTH,
    t("validation.tooLong", {
      label: t("invoices.form.notes"),
      max: INVOICE_NOTES_MAX_LENGTH,
    }),
  ),
  customItems: buildCustomItemsSchema(t),
});

const refineDiscountReason =
  (t: AppTranslator) =>
  (
    values: { discountAmount: string; discountReason: string },
    ctx: z.RefinementCtx,
  ) => {
    if (
      Number(values.discountAmount || 0) > 0 &&
      !values.discountReason.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["discountReason"],
        message: t("invoices.errors.discountReasonRequired"),
      });
    }
  };

export const buildCreateInvoiceSchema = (t: AppTranslator) =>
  z
    .object({
      leaseId: z
        .string()
        .min(1, t("validation.required", { label: t("common.fields.lease") })),
      month: z
        .string()
        .min(
          1,
          t("validation.required", { label: t("invoices.billingMonth") }),
        ),
      ...buildDiscountShape(t),
    })
    .superRefine(refineDiscountReason(t));

export type CreateInvoiceFormValues = z.infer<
  ReturnType<typeof buildCreateInvoiceSchema>
>;

export const buildEditInvoiceSchema = (t: AppTranslator) =>
  z
    .object({
      dueDate: z
        .string()
        .min(1, t("validation.required", { label: t("invoices.dueDate") })),
      ...buildDiscountShape(t),
    })
    .superRefine(refineDiscountReason(t));

export type EditInvoiceFormValues = z.infer<
  ReturnType<typeof buildEditInvoiceSchema>
>;

export const buildCancelInvoiceSchema = (t: AppTranslator) =>
  z.object({
    reason: z
      .string()
      .refine(
        (value) => value.trim() !== "",
        t("validation.required", { label: t("common.fields.reason") }),
      )
      .refine(
        (value) => value.trim().length <= INVOICE_CANCEL_REASON_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.reason"),
          max: INVOICE_CANCEL_REASON_MAX_LENGTH,
        }),
      ),
  });

export type CancelInvoiceFormValues = z.infer<
  ReturnType<typeof buildCancelInvoiceSchema>
>;
