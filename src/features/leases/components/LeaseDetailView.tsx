"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleX, SquarePen, Trash2 } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import type { AppTranslator } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseDepositReturnCard } from "@/features/deposit-returns/components/LeaseDepositReturnCard";
import { LeaseInvoicesCard } from "@/features/invoices/components/LeaseInvoicesCard";
import { LeaseUtilityServicesCard } from "@/features/lease-utility-services/components/LeaseUtilityServicesCard";
import { LeaseOrigin, LeaseStatus } from "@/features/leases/constants";
import { useIsLeaseRenewed, useLease } from "@/features/leases/queries";
import type { Lease } from "@/features/leases/types";
import {
  formatLeaseTerm,
  getActivationBlockers,
  isLeaseEditable,
  isLeaseTerminable,
} from "@/features/leases/utils";
import { useProperty } from "@/features/properties/queries";
import { useRoom } from "@/features/rooms/queries";
import { UtilityReadingType } from "@/features/utility-readings/constants";
import { LeaseReadingsCard } from "@/features/utility-readings/components/LeaseReadingsCard";
import { MoveReadingsModal } from "@/features/utility-readings/components/MoveReadingsModal";
import {
  type MoveReadingType,
  getLeaseMoveOutDate,
} from "@/features/utility-readings/utils";
import { ChevronLeftIcon } from "@/icons";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { ActivateLeaseDialog } from "./ActivateLeaseDialog";
import { DeleteLeaseDialog } from "./DeleteLeaseDialog";
import { LeaseStatusBadge } from "./LeaseStatusBadge";
import { LeaseStatusTimeline } from "./LeaseStatusTimeline";
import { LeaseTenantsCard } from "./LeaseTenantsCard";
import { TerminateLeaseModal } from "./TerminateLeaseModal";
import { Card } from "@/components/ui/card";

interface LeaseDetailViewProps {
  leaseId: string;
  origin?: LeaseOrigin;
}

const linkClassName = "text-brand-500 hover:text-brand-600 hover:underline";

const formatBillingDay = (lease: Lease, t: AppTranslator) =>
  lease.billingDay != null
    ? t("leases.billingDayValue", { day: lease.billingDay })
    : t("leases.billingDayFromStart", {
        day: Number(lease.startDate.slice(8, 10)),
      });

export function LeaseDetailView({ leaseId, origin }: LeaseDetailViewProps) {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [isTerminating, setIsTerminating] = useState(false);
  const [recordingType, setRecordingType] = useState<MoveReadingType | null>(
    null,
  );
  const { data: lease, isLoading, error } = useLease(leaseId);
  const { isRenewed, isKnown: isRenewalKnown } = useIsLeaseRenewed(lease, {
    enabled: !!lease && lease.status !== LeaseStatus.Draft,
  });
  const { data: property } = useProperty(lease?.propertyId ?? "", {
    enabled: !!lease,
  });
  const {
    data: room,
    isLoading: isRoomLoading,
    error: roomError,
  } = useRoom(lease?.roomId ?? "", { enabled: !!lease });

  const { activationBlockers, hasFormFixableBlocker } = useMemo(() => {
    const blockers =
      lease && isLeaseEditable(lease)
        ? getActivationBlockers(lease, room, t)
        : [];
    return {
      activationBlockers: blockers,
      hasFormFixableBlocker: blockers.some((blocker) => blocker.fixableInForm),
    };
  }, [lease, room, t]);
  const canActivate =
    !isRoomLoading && !roomError && activationBlockers.length === 0;

  const roomPath = lease && ROUTES.roomDetail(lease.roomId);
  const isFromRoom = origin === LeaseOrigin.Room;
  const backPath = isFromRoom && roomPath ? roomPath : ROUTES.leases();

  return (
    <div>
      <PageTitle
        title={
          lease
            ? t("leases.leaseTitle", { code: lease.leaseCode })
            : t("common.fields.lease")
        }
      />

      <Link
        href={backPath}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {isFromRoom
          ? t("leases.backToRoom", { number: lease?.roomNumber ?? "" })
          : t("leases.backToLeases")}
      </Link>

      {isLoading && (
        <SkeletonDetailPage infoCount={12} actions={3} extraCards={3} />
      )}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {lease && roomPath && (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {lease.leaseCode}
                  </h4>
                  <LeaseStatusBadge status={lease.status} />
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  <Link href={roomPath} className={linkClassName}>
                    {t("common.roomNumber", { number: lease.roomNumber })}
                  </Link>
                  {property && ` · ${property.name}`}
                  {" · "}
                  {formatLeaseTerm(lease, t, formatDate)}
                </p>

                <p className="mt-5 mb-1 text-3xl font-medium text-gray-800 dark:text-white/90">
                  {formatCurrency(lease.monthlyRent)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t("leases.monthlyRent")}
                </p>
              </div>

              {isLeaseEditable(lease) ? (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setIsActivating(true)}
                    disabled={!canActivate}
                    className="shadow-theme-xs bg-brand-500 hover:bg-brand-600 focus-visible:ring-brand-500/20 disabled:bg-brand-300 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden disabled:cursor-not-allowed sm:w-auto"
                  >
                    <CircleCheck className="h-4 w-4" aria-hidden />
                    {t("leases.activate")}
                  </button>
                  <Link
                    href={ROUTES.editLease(lease.id, origin)}
                    className="shadow-theme-xs inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    {t("common.actions.edit")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsDeleting(true)}
                    className="shadow-theme-xs bg-error-500 hover:bg-error-600 focus-visible:ring-error-500/20 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden sm:w-auto"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    {t("common.actions.delete")}
                  </button>
                </div>
              ) : isLeaseTerminable(lease) ? (
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <button
                    type="button"
                    onClick={() => setIsTerminating(true)}
                    className="shadow-theme-xs bg-error-500 hover:bg-error-600 focus-visible:ring-error-500/20 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden sm:w-auto"
                  >
                    <CircleX className="h-4 w-4" aria-hidden />
                    {t("leases.terminate")}
                  </button>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t("leases.termsLocked")}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t("leases.onlyDraft")}
                </p>
              )}
            </div>

            {activationBlockers.length > 0 && (
              <div className="border-warning-500/30 bg-warning-50 dark:bg-warning-500/10 mt-6 rounded-lg border px-4 py-3">
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {t("leases.cannotActivate")}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-600 dark:text-gray-400">
                  {activationBlockers.map((blocker) => (
                    <li key={blocker.message}>{blocker.message}</li>
                  ))}
                </ul>
                {hasFormFixableBlocker && (
                  <Link
                    href={ROUTES.editLease(lease.id, origin)}
                    className={`mt-2 inline-block text-sm ${linkClassName}`}
                  >
                    {t("leases.edit")}
                  </Link>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h4 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-6 dark:text-white/90">
              {t("leases.details")}
            </h4>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-7 xl:grid-cols-3">
              <InfoItem label={t("leases.leaseCode")} value={lease.leaseCode} />
              <InfoItem
                label={t("common.fields.room")}
                value={
                  <Link href={roomPath} className={linkClassName}>
                    {t("common.roomNumber", { number: lease.roomNumber })}
                  </Link>
                }
              />
              <InfoItem
                label={t("common.fields.property")}
                value={property?.name}
              />
              <InfoItem
                label={t("leases.startDate")}
                value={formatDate(lease.startDate, DateStyle.Date)}
              />
              <InfoItem
                label={t("leases.endDate")}
                value={
                  lease.endDate
                    ? formatDate(lease.endDate, DateStyle.Date)
                    : t("leases.noEndDate")
                }
              />
              <InfoItem
                label={t("leases.billingDay")}
                value={formatBillingDay(lease, t)}
              />
              <InfoItem
                label={t("leases.monthlyRent")}
                value={formatCurrency(lease.monthlyRent)}
              />
              <InfoItem
                label={t("leases.depositAmount")}
                value={formatCurrency(lease.depositAmount)}
              />
              <InfoItem
                label={t("leases.previousLease")}
                value={
                  lease.previousLeaseId && (
                    <Link
                      href={ROUTES.leaseDetail(lease.previousLeaseId, origin)}
                      className={linkClassName}
                    >
                      {t("leases.viewPreviousLease")}
                    </Link>
                  )
                }
              />
              <InfoItem
                label={t("leases.signedAt")}
                value={formatDate(lease.signedAt)}
              />
              <InfoItem
                label={t("common.fields.createdAt")}
                value={formatDate(lease.createdAt)}
              />
              <InfoItem
                label={t("common.fields.updatedAt")}
                value={formatDate(lease.updatedAt)}
              />
              {lease.status === LeaseStatus.Terminated && (
                <>
                  <InfoItem
                    label={t("leases.terminatedAt")}
                    value={formatDate(lease.terminatedAt)}
                  />
                  <InfoItem
                    label={t("leases.terminationReason")}
                    value={lease.terminationReason}
                  />
                </>
              )}
            </div>
          </Card>

          <LeaseTenantsCard lease={lease} capacity={room?.capacity} />

          <LeaseUtilityServicesCard lease={lease} />

          {lease.status !== LeaseStatus.Draft && (
            <LeaseReadingsCard lease={lease} onRecord={setRecordingType} />
          )}

          <LeaseInvoicesCard lease={lease} />

          <LeaseDepositReturnCard lease={lease} />

          <Card>
            <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
              {t("common.statusHistory")}
            </h4>
            <LeaseStatusTimeline leaseId={lease.id} />
          </Card>
        </div>
      )}

      {lease && isActivating && (
        <ActivateLeaseDialog
          lease={lease}
          onClose={() => setIsActivating(false)}
          onRecordReadings={
            lease.previousLeaseId
              ? undefined
              : () => {
                  setIsActivating(false);
                  setRecordingType(UtilityReadingType.MoveIn);
                }
          }
        />
      )}

      {lease && isTerminating && (
        <TerminateLeaseModal
          lease={lease}
          onClose={() => setIsTerminating(false)}
          onRecordReadings={
            isRenewalKnown && !isRenewed
              ? () => {
                  setIsTerminating(false);
                  setRecordingType(UtilityReadingType.MoveOut);
                }
              : undefined
          }
        />
      )}

      {lease && recordingType && (
        <MoveReadingsModal
          type={recordingType}
          roomId={lease.roomId}
          lease={{ id: lease.id, leaseCode: lease.leaseCode }}
          defaultReadOn={
            recordingType === UtilityReadingType.MoveOut
              ? getLeaseMoveOutDate(lease)
              : undefined
          }
          onClose={() => setRecordingType(null)}
        />
      )}

      {lease && isDeleting && (
        <DeleteLeaseDialog
          lease={lease}
          onClose={() => setIsDeleting(false)}
          onDeleted={() => router.push(backPath)}
        />
      )}
    </div>
  );
}
