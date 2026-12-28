"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Ban, CircleCheck, SquarePen } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Card } from "@/components/ui/card";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { SkeletonList } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnStatus } from "@/features/deposit-returns/constants";
import {
  useDepositReturn,
  useDepositReturns,
} from "@/features/deposit-returns/queries";
import type {
  DepositReturn,
  DepositReturnDetail,
} from "@/features/deposit-returns/types";
import {
  buildSuggestedDeduction,
  canCompleteDepositReturn,
  canManageDepositReturn,
  getAmountToReturn,
  isDepositReturnOpen,
} from "@/features/deposit-returns/utils";
import { LeaseStatus } from "@/features/leases/constants";
import { useLeaseRenewal } from "@/features/leases/queries";
import type { Lease } from "@/features/leases/types";
import { useActorName } from "@/hooks/useActorName";
import { useUserRole } from "@/hooks/useUserRole";
import { PlusIcon } from "@/icons";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { CancelDepositReturnDialog } from "./CancelDepositReturnDialog";
import { CompleteDepositReturnModal } from "./CompleteDepositReturnModal";
import { DepositReturnFormModal } from "./DepositReturnFormModal";
import { DepositReturnStatusBadge } from "./DepositReturnStatusBadge";
import { DepositReturnWarnings } from "./DepositReturnWarnings";

const DEPOSIT_RETURNS_LIMIT = 20;

const linkClassName = "text-brand-500 hover:text-brand-600 hover:underline";
const primaryButtonClassName =
  "shadow-theme-xs bg-brand-500 hover:bg-brand-600 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition";
const outlineButtonClassName =
  "shadow-theme-xs inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200";

type ModalState =
  | { kind: "create" }
  | {
      kind: "edit";
      depositReturn: DepositReturn;
      defaults?: { deductionAmount: string; deductionReason: string };
    }
  | { kind: "cancel"; depositReturn: DepositReturn }
  | { kind: "complete"; depositReturn: DepositReturnDetail }
  | null;

const isLeaseEnded = (lease: Pick<Lease, "status">) =>
  lease.status === LeaseStatus.Terminated ||
  lease.status === LeaseStatus.Expired;

const AmountRow: React.FC<{
  label: string;
  amount: string;
  note?: string | null;
  emphasis?: boolean;
}> = ({ label, amount, note, emphasis = false }) => (
  <div
    className={`flex flex-wrap items-baseline gap-x-4 py-2 text-sm ${
      emphasis
        ? "border-t border-gray-100 font-medium text-gray-800 dark:border-white/5 dark:text-white/90"
        : "text-gray-600 dark:text-gray-400"
    }`}
  >
    <span className="w-40 shrink-0">{label}</span>
    <span className="w-36 text-right tabular-nums">{amount}</span>
    {note && <span className="text-gray-500 dark:text-gray-400">{note}</span>}
  </div>
);

const DepositReturnSummary: React.FC<{ depositReturn: DepositReturn }> = ({
  depositReturn,
}) => {
  const t = useTranslations("depositReturns");

  return (
    <div className="max-w-2xl">
      <AmountRow
        label={t("collected")}
        amount={formatCurrency(depositReturn.depositOriginal)}
      />
      <AmountRow
        label={t("deduction")}
        amount={
          depositReturn.deductionAmount > 0
            ? `-${formatCurrency(depositReturn.deductionAmount)}`
            : formatCurrency(0)
        }
        note={depositReturn.deductionReason}
      />
      <AmountRow
        label={
          depositReturn.status === DepositReturnStatus.Completed
            ? t("returned")
            : t("toReturn")
        }
        amount={formatCurrency(getAmountToReturn(depositReturn))}
        emphasis
      />
    </div>
  );
};

const CompletedDetails: React.FC<{ depositReturn: DepositReturn }> = ({
  depositReturn,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const actorName = useActorName();
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-7 xl:grid-cols-4">
      <InfoItem
        label={t("depositReturns.returnedOn")}
        value={formatDate(depositReturn.returnedAt, DateStyle.Date)}
      />
      <InfoItem
        label={t("payments.methodLabel")}
        value={
          depositReturn.paymentMethod
            ? t(`payments.method.${depositReturn.paymentMethod}`)
            : t("depositReturns.nothingPaidOut")
        }
      />
      <InfoItem
        label={t("payments.form.transactionReference")}
        value={depositReturn.transactionReference}
      />
      <InfoItem
        label={t("depositReturns.processedBy")}
        value={actorName(depositReturn.processedBy)}
      />
    </div>
  );
};

const CancelledReturns: React.FC<{ depositReturns: DepositReturn[] }> = ({
  depositReturns,
}) => {
  const t = useTranslations("depositReturns");
  const formatDate = useFormatDate();
  const [isOpen, setIsOpen] = useState(false);
  if (depositReturns.length === 0) return null;

  return (
    <div className="mt-5 text-sm">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="text-gray-500 hover:text-gray-700 hover:underline dark:text-gray-400 dark:hover:text-gray-300"
      >
        {t("cancelledReturns", { count: depositReturns.length })}
      </button>
      {isOpen && (
        <ul className="mt-2 space-y-1 text-gray-500 dark:text-gray-400">
          {depositReturns.map((item) => (
            <li key={item.id}>
              {item.deductionReason
                ? t("cancelledItemReason", {
                    date: formatDate(item.createdAt, DateStyle.Date),
                    amount: formatCurrency(item.deductionAmount),
                    reason: item.deductionReason,
                  })
                : t("cancelledItem", {
                    date: formatDate(item.createdAt, DateStyle.Date),
                    amount: formatCurrency(item.deductionAmount),
                  })}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface LeaseDepositReturnCardProps {
  lease: Lease;
}

export const LeaseDepositReturnCard: React.FC<LeaseDepositReturnCardProps> = ({
  lease,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();

  const isEnded = isLeaseEnded(lease);
  const { currentOrgRoleSlug } = useUserRole();
  const [modal, setModal] = useState<ModalState>(null);

  const renewalQuery = useLeaseRenewal(lease, { enabled: isEnded });
  const listQuery = useDepositReturns(
    {
      leaseId: lease.id,
      sortBy: "createdAt",
      sortOrder: "desc",
      pageSize: DEPOSIT_RETURNS_LIMIT,
    },
    { enabled: isEnded },
  );
  const depositReturns = listQuery.data?.items ?? [];
  const openReturn = depositReturns.find(isDepositReturnOpen);
  const cancelledReturns = depositReturns.filter(
    (item) => !isDepositReturnOpen(item),
  );
  const detailQuery = useDepositReturn(openReturn?.id ?? "", {
    enabled: isEnded && !!openReturn,
  });

  if (!isEnded) return null;

  const canManage = canManageDepositReturn(currentOrgRoleSlug);
  const canComplete = canCompleteDepositReturn(currentOrgRoleSlug);
  const detail: DepositReturnDetail | undefined =
    detailQuery.data?.id === openReturn?.id ? detailQuery.data : undefined;
  const current: DepositReturn | undefined = detail ?? openReturn;
  const renewal = renewalQuery.renewal;
  const isLoading =
    listQuery.isLoading || renewalQuery.isLoading || detailQuery.isLoading;
  const error = listQuery.error ?? renewalQuery.error ?? detailQuery.error;
  const isPending = current?.status === DepositReturnStatus.Pending;

  const renderBody = () => {
    if (isLoading) return <SkeletonList rows={3} variant="divided" />;
    if (error)
      return (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      );

    if (!current) {
      if (renewal)
        return (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t.rich("depositReturns.movedToRenewal", {
              code: renewal.leaseCode,
              link: (chunks) => (
                <Link
                  href={ROUTES.leaseDetail(renewal.id)}
                  className={linkClassName}
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        );
      return (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <InfoItem
            label={t("depositReturns.agreedDeposit")}
            value={formatCurrency(lease.depositAmount)}
          />
          {canManage && (
            <button
              type="button"
              onClick={() => setModal({ kind: "create" })}
              className={primaryButtonClassName}
            >
              <PlusIcon />
              {t("depositReturns.start")}
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <DepositReturnSummary depositReturn={current} />

        {current.note && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("depositReturns.noteValue", { note: current.note })}
          </p>
        )}

        {isPending && detail && (
          <DepositReturnWarnings
            detail={detail}
            action={
              canManage &&
              detail.suggestedDeduction > 0 &&
              detail.suggestedDeduction !== detail.deductionAmount && (
                <button
                  type="button"
                  onClick={() => {
                    const suggestion = buildSuggestedDeduction(detail, t);
                    setModal({
                      kind: "edit",
                      depositReturn: detail,
                      defaults: {
                        deductionAmount: String(suggestion.amount),
                        deductionReason: suggestion.reason,
                      },
                    });
                  }}
                  className={`font-medium ${linkClassName}`}
                >
                  {t("depositReturns.useSuggested")}
                </button>
              )
            }
          />
        )}

        {current.status === DepositReturnStatus.Completed && (
          <CompletedDetails depositReturn={current} />
        )}

        {isPending && canManage && (
          <div className="flex flex-wrap items-center gap-3">
            {canComplete ? (
              <button
                type="button"
                onClick={() =>
                  detail &&
                  setModal({ kind: "complete", depositReturn: detail })
                }
                disabled={!detail}
                className={`${primaryButtonClassName} disabled:bg-brand-300 disabled:cursor-not-allowed`}
              >
                <CircleCheck className="h-4 w-4" aria-hidden />
                {t("depositReturns.complete.submit")}
              </button>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("depositReturns.waitingForAdmin")}
              </p>
            )}
            <button
              type="button"
              onClick={() => setModal({ kind: "edit", depositReturn: current })}
              className={outlineButtonClassName}
            >
              <SquarePen className="h-4 w-4" aria-hidden />
              {t("common.actions.edit")}
            </button>
            <button
              type="button"
              onClick={() =>
                setModal({ kind: "cancel", depositReturn: current })
              }
              className={outlineButtonClassName}
            >
              <Ban className="h-4 w-4" aria-hidden />
              {t("depositReturns.cancel")}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center gap-3 lg:mb-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("depositReturns.single")}
        </h4>
        {current && <DepositReturnStatusBadge status={current.status} />}
      </div>

      {renderBody()}

      {!isLoading && !error && (
        <CancelledReturns depositReturns={cancelledReturns} />
      )}

      {modal?.kind === "create" && (
        <DepositReturnFormModal lease={lease} onClose={() => setModal(null)} />
      )}
      {modal?.kind === "edit" && (
        <DepositReturnFormModal
          lease={lease}
          depositReturn={modal.depositReturn}
          defaultValues={modal.defaults}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === "cancel" && (
        <CancelDepositReturnDialog
          depositReturn={modal.depositReturn}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === "complete" && (
        <CompleteDepositReturnModal
          depositReturn={modal.depositReturn}
          onClose={() => setModal(null)}
        />
      )}
    </Card>
  );
};
