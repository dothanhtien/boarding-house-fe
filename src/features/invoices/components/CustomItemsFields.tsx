"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Trash2 } from "lucide-react";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { INVOICE_MAX_CUSTOM_ITEMS } from "@/features/invoices/constants";
import {
  EMPTY_CUSTOM_ITEM,
  type CustomItemFormValue,
} from "@/features/invoices/schemas";
import { PlusIcon } from "@/icons";

type FormWithCustomItems = { customItems: CustomItemFormValue[] };

interface CustomItemsFieldsProps {
  disabled?: boolean;
}

export const CustomItemsFields: React.FC<CustomItemsFieldsProps> = ({
  disabled = false,
}) => {
  const t = useTranslations();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<FormWithCustomItems>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "customItems",
  });
  const isFull = fields.length >= INVOICE_MAX_CUSTOM_ITEMS;
  const listError =
    errors.customItems?.root?.message ?? errors.customItems?.message;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-400">
            {t("invoices.customItems.title")}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t("invoices.customItems.hint")}
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          startIcon={<PlusIcon />}
          disabled={disabled || isFull}
          onClick={() => append({ ...EMPTY_CUSTOM_ITEM })}
        >
          {t("invoices.customItems.add")}
        </Button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {t("invoices.customItems.none")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {fields.map((field, index) => {
            const itemErrors = errors.customItems?.[index];
            return (
              <li
                key={field.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-lg border border-gray-200 p-3 sm:grid-cols-[minmax(0,1fr)_90px_150px_auto] dark:border-gray-800"
              >
                <div className="col-span-2 sm:col-span-1">
                  <Input
                    placeholder={t("common.fields.description")}
                    aria-label={t("invoices.customItems.description", {
                      number: index + 1,
                    })}
                    disabled={disabled}
                    error={!!itemErrors?.description}
                    hint={itemErrors?.description?.message}
                    {...register(`customItems.${index}.description`)}
                  />
                </div>
                <Input
                  placeholder={t("invoices.lines.quantity")}
                  inputMode="decimal"
                  aria-label={t("invoices.customItems.quantity", {
                    number: index + 1,
                  })}
                  disabled={disabled}
                  error={!!itemErrors?.quantity}
                  hint={itemErrors?.quantity?.message}
                  {...register(`customItems.${index}.quantity`)}
                />
                <Input
                  placeholder={t("invoices.lines.unitPrice")}
                  inputMode="decimal"
                  aria-label={t("invoices.customItems.unitPrice", {
                    number: index + 1,
                  })}
                  disabled={disabled}
                  error={!!itemErrors?.unitPrice}
                  hint={itemErrors?.unitPrice?.message}
                  {...register(`customItems.${index}.unitPrice`)}
                />
                <button
                  type="button"
                  aria-label={t("invoices.customItems.remove", {
                    number: index + 1,
                  })}
                  disabled={disabled}
                  onClick={() => remove(index)}
                  className="hover:text-error-500 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 transition disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {listError && <p className="text-error-500 mt-2 text-xs">{listError}</p>}
    </div>
  );
};
