"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { useSendInvoices } from "@/features/invoices/mutations";
import { useAwaitingSendCount } from "@/features/invoices/queries";
import { getInitialBatchMonth } from "@/features/invoices/utils";
import { usePropertyLookup } from "@/features/properties/queries";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { toBillingMonth } from "@/utils/month";
import { PropertyMonthFields } from "./PropertyMonthFields";

const LINK_CLASS_NAME =
  "text-brand-500 hover:text-brand-600 font-medium hover:underline";

interface SendInvoicesModalProps {
  initialPropertyId?: string;
  initialMonth?: string;
  onClose: () => void;
  onViewInvoices: () => void;
}

export const SendInvoicesModal: React.FC<SendInvoicesModalProps> = ({
  initialPropertyId = "",
  initialMonth,
  onClose,
  onViewInvoices,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [propertyId, setPropertyId] = useState(initialPropertyId);
  const [month, setMonth] = useState(() => getInitialBatchMonth(initialMonth));
  const { data: properties = [] } = usePropertyLookup();
  const isPropertyListed = properties.some(({ id }) => id === propertyId);
  const {
    data: count,
    isFetching: isCounting,
    error: countError,
    refetch: recount,
  } = useAwaitingSendCount(
    { propertyId, month },
    { enabled: isPropertyListed },
  );
  const {
    mutate: send,
    reset,
    data: result,
    error,
    isPending,
  } = useSendInvoices();

  const unsentHref = ROUTES.invoices({ propertyId, month, awaitingSend: true });
  const hasUnsent =
    !!result && (result.skippedCount > 0 || result.failedCount > 0);

  const handleClose = () => {
    if (!isPending) onClose();
  };

  const renderCount = () => {
    if (!isPropertyListed || isPending) return null;
    if (result && !(hasUnsent && countError)) return null;
    if (isCounting) return <p>{t("invoices.sendBatch.counting")}</p>;
    if (countError) {
      return (
        <p className="text-error-500">
          {localizeApiError(countError).message}{" "}
          <button
            type="button"
            className={LINK_CLASS_NAME}
            onClick={() => recount()}
          >
            {t("common.actions.retry")}
          </button>
        </p>
      );
    }
    if (!count) return <p>{t("invoices.sendBatch.nothing")}</p>;
    return (
      <p>
        {t("invoices.sendBatch.count", { count })}{" "}
        <Link
          href={unsentHref}
          onClick={onViewInvoices}
          className={LINK_CLASS_NAME}
        >
          {t("invoices.sendBatch.preview")}
        </Link>
      </p>
    );
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      showCloseButton={!isPending}
      className="m-4 max-w-[640px]"
      labelledBy="sendInvoicesTitle"
    >
      <div
        aria-busy={isPending}
        className="flex max-h-[90vh] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900"
      >
        <h4
          id="sendInvoicesTitle"
          className="mb-2 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("invoices.sendBatch.title")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("invoices.sendBatch.hint")} {t("invoices.send.hint")}
        </p>

        <div className="custom-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-1 pb-1">
          <PropertyMonthFields
            idPrefix="sendInvoices"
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

          {error && (
            <div role="alert" className="text-error-500 text-sm">
              <p>{localizeApiError(error).message}</p>
              {(error.status === null ||
                error.status >= HttpStatus.InternalServerError) && (
                <p className="mt-1">{t("invoices.sendBatch.maybeSent")}</p>
              )}
            </div>
          )}

          <div
            role="status"
            className="text-sm text-gray-600 dark:text-gray-400"
          >
            {renderCount()}
            {isPending && <p>{t("invoices.sendBatch.takesTime")}</p>}
            {result && (
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="font-medium text-gray-800 dark:text-white/90">
                  {t("invoices.sendBatch.result", {
                    sent: result.sentCount,
                    skipped: result.skippedCount,
                    failed: result.failedCount,
                  })}
                </p>
                {hasUnsent && (
                  <Link
                    href={unsentHref}
                    onClick={onViewInvoices}
                    className={LINK_CLASS_NAME}
                  >
                    {t("invoices.sendBatch.viewUnsent")}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {t("common.actions.close")}
          </Button>
          {(!result || hasUnsent) && (
            <Button
              type="button"
              disabled={
                isPending ||
                !isPropertyListed ||
                isCounting ||
                !!countError ||
                !count
              }
              onClick={() =>
                send({
                  propertyId,
                  payload: { billingMonth: toBillingMonth(month) },
                })
              }
            >
              {isPending
                ? t("invoices.send.sending")
                : result
                  ? t("invoices.send.again")
                  : t("invoices.send.send")}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
