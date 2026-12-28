"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useSendInvoice } from "@/features/invoices/mutations";
import {
  useInvoiceRecipients,
  useInvoiceReminders,
} from "@/features/invoices/queries";
import type { Invoice } from "@/features/invoices/types";
import {
  groupReminders,
  isInvoiceSendable,
  isOutcomeUnknown,
} from "@/features/invoices/utils";
import { useActorName } from "@/hooks/useActorName";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { DateStyle } from "@/utils/date";

interface SendInvoiceDialogProps {
  invoice: Invoice;
  onClose: () => void;
}

export const SendInvoiceDialog: React.FC<SendInvoiceDialogProps> = ({
  invoice,
  onClose,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const actorName = useActorName();
  const { data: recipients, isLoading: isLoadingRecipients } =
    useInvoiceRecipients(invoice.id);
  const { data: reminders = [] } = useInvoiceReminders(invoice.id);
  const { mutate: send, isPending, error } = useSendInvoice();

  const lastSend = groupReminders(reminders).at(0);
  const hasNoRecipients = recipients?.length === 0;
  const canSend =
    !isPending &&
    !isLoadingRecipients &&
    !hasNoRecipients &&
    isInvoiceSendable(invoice);

  const handleClose = () => {
    if (!isPending) onClose();
  };

  const handleSend = () =>
    send(invoice.id, {
      onSuccess: () => {
        toast.success(t("invoices.send.success"));
        onClose();
      },
    });

  return (
    <Modal
      isOpen
      onClose={handleClose}
      showCloseButton={!isPending}
      className="m-4 max-w-[520px]"
      labelledBy="sendInvoiceTitle"
    >
      <div
        aria-busy={isPending}
        className="flex max-h-[90vh] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900"
      >
        <h4
          id="sendInvoiceTitle"
          className="mb-2 pr-12 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t(
            invoice.sentAt ? "invoices.send.againTitle" : "invoices.send.title",
            {
              number: invoice.invoiceNumber,
            },
          )}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("invoices.send.hint")}
        </p>

        <div className="custom-scrollbar mt-5 min-h-0 flex-1 space-y-4 overflow-y-auto text-sm">
          {lastSend && (
            <p className="font-medium text-gray-800 dark:text-white/90">
              {t("invoices.send.lastSent", {
                date: formatDate(lastSend.sentAt, DateStyle.DateTime),
                actor: actorName(lastSend.sentBy),
              })}
            </p>
          )}

          {isLoadingRecipients && (
            <p role="status" className="text-gray-500 dark:text-gray-400">
              {t("invoices.send.loadingRecipients")}
            </p>
          )}

          {hasNoRecipients && (
            <p role="alert" className="text-warning-600 dark:text-warning-400">
              {t("invoices.send.noRecipients")}
            </p>
          )}

          {recipients && recipients.length > 0 && (
            <div>
              <p className="mb-2 text-gray-500 dark:text-gray-400">
                {t("invoices.send.recipients")}
              </p>
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
                {recipients.map((recipient) => (
                  <li
                    key={recipient.userId}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <span className="min-w-0 wrap-break-word text-gray-800 dark:text-white/90">
                      {recipient.fullName}
                    </span>
                    {!recipient.canReceiveEmail && (
                      <span className="text-theme-xs shrink-0 text-gray-500 dark:text-gray-400">
                        {t("invoices.send.inAppOnly")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {error && (
            <div role="alert" className="text-error-500">
              <p>{localizeApiError(error).message}</p>
              {isOutcomeUnknown(error) && (
                <p className="mt-1">{t("invoices.send.maybeSent")}</p>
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
            {t("common.actions.cancel")}
          </Button>
          <Button type="button" disabled={!canSend} onClick={handleSend}>
            {isPending
              ? t("invoices.send.sending")
              : invoice.sentAt
                ? t("invoices.send.again")
                : t("invoices.send.send")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
