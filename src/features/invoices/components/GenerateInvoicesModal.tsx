"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useGenerateInvoices } from "@/features/invoices/mutations";
import { useAwaitingSendCount } from "@/features/invoices/queries";
import { getInitialBatchMonth } from "@/features/invoices/utils";
import { HttpStatus } from "@/enums/httpStatus";
import { usePropertyLookup } from "@/features/properties/queries";
import { toBillingMonth } from "@/utils/month";
import { GenerationRunResult } from "./GenerationRunResult";
import { PropertyMonthFields } from "./PropertyMonthFields";

interface GenerateInvoicesModalProps {
  initialPropertyId?: string;
  initialMonth?: string;
  onClose: () => void;
  onViewInvoices: () => void;
  onSendInvoices: (filters: { propertyId: string; month: string }) => void;
}

export const GenerateInvoicesModal: React.FC<GenerateInvoicesModalProps> = ({
  initialPropertyId = "",
  initialMonth,
  onClose,
  onViewInvoices,
  onSendInvoices,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [month, setMonth] = useState(() => getInitialBatchMonth(initialMonth));
  const { data: properties = [] } = usePropertyLookup();
  const {
    mutate: generate,
    reset,
    data: run,
    error,
    isPending,
  } = useGenerateInvoices();

  const { data: awaitingSendCount = 0, isFetching: isCounting } =
    useAwaitingSendCount({ propertyId, month }, { enabled: !!run });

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
          <PropertyMonthFields
            idPrefix="generateInvoices"
            propertyId={propertyId}
            month={month}
            disabled={isPending}
            onPropertyChange={(value) => {
              setPropertyId(value);
              reset();
            }}
            onMonthChange={(value) => {
              setMonth(value);
              reset();
            }}
          />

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
              <GenerationRunResult run={run} onViewInvoices={onViewInvoices} />
              {awaitingSendCount > 0 && !isCounting && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-4"
                  onClick={() => onSendInvoices({ propertyId, month })}
                >
                  {t("invoices.sendBatch.sendToTenants")}
                </Button>
              )}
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
