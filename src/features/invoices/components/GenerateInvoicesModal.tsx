"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { INVOICE_FILTER_MONTH_LOOKBACK } from "@/features/invoices/constants";
import { useGenerateInvoices } from "@/features/invoices/mutations";
import {
  getDefaultInvoiceMonth,
  getInvoiceMonthOptions,
} from "@/features/invoices/utils";
import { HttpStatus } from "@/enums/httpStatus";
import { usePropertyLookup } from "@/features/properties/queries";
import { toBillingMonth } from "@/utils/month";
import { GenerationRunResult } from "./GenerationRunResult";
import { InvoiceMonthSelect } from "./InvoiceMonthSelect";

const getInitialMonth = (month?: string) =>
  getInvoiceMonthOptions(INVOICE_FILTER_MONTH_LOOKBACK).some(
    (option) => option.value === month,
  )
    ? month!
    : getDefaultInvoiceMonth();

interface GenerateInvoicesModalProps {
  initialPropertyId?: string;
  initialMonth?: string;
  onClose: () => void;
  onViewInvoices: (filters: { propertyId: string; month: string }) => void;
}

export const GenerateInvoicesModal: React.FC<GenerateInvoicesModalProps> = ({
  initialPropertyId = "",
  initialMonth,
  onClose,
  onViewInvoices,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [month, setMonth] = useState(() => getInitialMonth(initialMonth));
  const {
    data: properties = [],
    isLoading: isLoadingProperties,
    error: propertiesError,
  } = usePropertyLookup();
  const {
    mutate: generate,
    reset,
    data: run,
    error,
    isPending,
  } = useGenerateInvoices();

  const isPropertyListed = properties.some(({ id }) => id === propertyId);

  const handleClose = () => {
    if (!isPending) onClose();
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      showCloseButton={!isPending}
      className="m-4 max-w-[640px]"
      labelledBy="generateInvoicesTitle"
    >
      <div
        aria-busy={isPending}
        className="flex max-h-[90vh] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900"
      >
        <h4
          id="generateInvoicesTitle"
          className="mb-2 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("invoices.generate.title")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("invoices.generate.hint")}
        </p>

        <div className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-1 pb-1">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="generateInvoicesProperty">
                {t("common.fields.property")}
              </Label>
              <Select
                id="generateInvoicesProperty"
                options={properties.map((property) => ({
                  value: property.id,
                  label: property.name,
                }))}
                placeholder={
                  isLoadingProperties
                    ? t("common.loading")
                    : t("invoices.generate.selectProperty")
                }
                value={propertyId}
                disabled={isPending || isLoadingProperties}
                onChange={(value) => {
                  setPropertyId(value);
                  reset();
                }}
              />
              {propertiesError && (
                <p className="text-error-500 mt-1.5 text-sm">
                  {localizeApiError(propertiesError).message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="generateInvoicesMonth">
                {t("invoices.billingMonth")}
              </Label>
              <InvoiceMonthSelect
                id="generateInvoicesMonth"
                lookback={INVOICE_FILTER_MONTH_LOOKBACK}
                value={month}
                disabled={isPending}
                onChange={(value) => {
                  setMonth(value);
                  reset();
                }}
              />
            </div>
          </div>

          {isPending && (
            <p
              role="status"
              className="text-sm text-gray-500 dark:text-gray-400"
            >
              {t("invoices.generate.takesTime")}
            </p>
          )}

          {error && (
            <div role="alert" className="text-error-500 text-sm">
              <p>{localizeApiError(error).message}</p>
              {(error.status === null ||
                error.status >= HttpStatus.InternalServerError) && (
                <p className="mt-1">{t("invoices.generate.maybeCreated")}</p>
              )}
            </div>
          )}

          {run && (
            <div role="status">
              <GenerationRunResult
                run={run}
                onViewInvoices={() => onViewInvoices({ propertyId, month })}
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {run ? t("common.actions.close") : t("common.actions.cancel")}
          </Button>
          <Button
            type="button"
            disabled={isPending || !isPropertyListed}
            onClick={() =>
              generate({
                propertyId,
                payload: { billingMonth: toBillingMonth(month) },
              })
            }
          >
            {isPending
              ? t("invoices.generate.generating")
              : run
                ? t("invoices.generate.again")
                : t("invoices.generate.generate")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
