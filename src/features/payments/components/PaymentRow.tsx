"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { PaymentStatus } from "@/features/payments/constants";
import type { Payment } from "@/features/payments/types";
import { canConfirmPayment } from "@/features/payments/utils";
import { useActorName } from "@/hooks/useActorName";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { PaymentMethodIcon } from "./PaymentMethodIcon";
import { PaymentStatusBadge } from "./PaymentStatusBadge";

interface PaymentRowProps {
  payment: Payment;
  canVoid: boolean;
  onConfirm: () => void;
  onVoid: () => void;
}

export const PaymentRow: React.FC<PaymentRowProps> = ({
  payment,
  canVoid,
  onConfirm,
  onVoid,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const [isExpanded, setIsExpanded] = useState(false);
  const actorName = useActorName();
  const isVoided = payment.status === PaymentStatus.Voided;
  const canConfirm = canConfirmPayment(payment);

  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <button
        type="button"
        onClick={() => setIsExpanded((value) => !value)}
        aria-expanded={isExpanded}
        className="flex w-full items-start justify-between gap-3 text-left"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-medium tabular-nums ${
                isVoided
                  ? "text-gray-400 line-through"
                  : "text-gray-800 dark:text-white/90"
              }`}
            >
              {formatCurrency(payment.amount)}
            </span>
            <PaymentStatusBadge status={payment.status} />
          </div>
          <p className="mt-1 flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <PaymentMethodIcon method={payment.method} size="sm" />
            <span className="min-w-0 pt-0.5">
              {t(`payments.method.${payment.method}`)} ·{" "}
              {formatDate(payment.paymentDate, DateStyle.Date)}
              {payment.payerName && ` · ${payment.payerName}`}
              {payment.transactionReference &&
                ` ${t("payments.row.reference", { reference: payment.transactionReference })}`}
            </span>
          </p>
          {isVoided && payment.voidReason && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {t("payments.row.voidedReason", { reason: payment.voidReason })}
            </p>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-gray-400" />
        ) : (
          <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-2 space-y-1 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-white/5 dark:text-gray-400">
          <p>
            {t("payments.row.recorded", {
              date: formatDate(payment.createdAt, DateStyle.DateTime),
              name: actorName(payment.createdBy),
            })}
          </p>
          {payment.confirmedAt && (
            <p>
              {t("payments.row.confirmed", {
                date: formatDate(payment.confirmedAt, DateStyle.DateTime),
                name: actorName(payment.confirmedBy),
              })}
            </p>
          )}
          {payment.voidedAt && (
            <p>
              {t("payments.row.voided", {
                date: formatDate(payment.voidedAt, DateStyle.DateTime),
                name: actorName(payment.voidedBy),
              })}
            </p>
          )}
          {payment.note && (
            <p className="whitespace-pre-line text-gray-700 dark:text-gray-300">
              {payment.note}
            </p>
          )}
        </div>
      )}

      {(canConfirm || canVoid) && (
        <div className="mt-2 flex gap-4">
          {canConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              className="text-brand-500 hover:text-brand-600 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("common.actions.confirm")}
            </button>
          )}
          {canVoid && (
            <button
              type="button"
              onClick={onVoid}
              className="text-error-500 hover:text-error-600 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t("payments.voidShort")}
            </button>
          )}
        </div>
      )}
    </li>
  );
};
