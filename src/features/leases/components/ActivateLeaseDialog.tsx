import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { Modal } from "@/components/ui/modal";
import { useActivateLease } from "@/features/leases/mutations";
import type { Lease } from "@/features/leases/types";
import { formatLeaseTerm } from "@/features/leases/utils";
import { formatCurrency } from "@/utils/currency";
import { DateStyle, getUtcToday } from "@/utils/date";

interface ActivateLeaseDialogProps {
  lease: Lease;
  onClose: () => void;
  onRecordReadings?: () => void;
}

export const ActivateLeaseDialog: React.FC<ActivateLeaseDialogProps> = ({
  lease,
  onClose,
  onRecordReadings,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const [isActivated, setIsActivated] = useState(false);
  const activateLeaseMutation = useActivateLease();
  const isPending = activateLeaseMutation.isPending;

  const representative = useMemo(
    () => lease.tenants.find((tenant) => tenant.isRepresentative),
    [lease.tenants],
  );
  const startsInFuture = useMemo(
    () => lease.startDate.slice(0, 10) > getUtcToday(),
    [lease.startDate],
  );

  const handleClose = () => {
    if (isPending) return;
    activateLeaseMutation.reset();
    onClose();
  };

  const handleConfirm = () => {
    activateLeaseMutation.mutate(lease, {
      onSuccess: () => {
        activateLeaseMutation.reset();
        toast.success(t("leases.activateDialog.activated"));
        if (onRecordReadings) setIsActivated(true);
        else onClose();
      },
    });
  };

  if (isActivated) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        className="m-4 max-w-[480px]"
        labelledBy="recordMoveInPromptTitle"
      >
        <div className="relative w-full max-w-[480px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
          <h4
            id="recordMoveInPromptTitle"
            className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90"
          >
            {t("leases.activateDialog.activated")}
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("leases.activateDialog.recordMoveIn", {
              room: lease.roomNumber,
            })}
          </p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("leases.later")}
            </Button>
            <Button type="button" onClick={onRecordReadings}>
              {t("leases.recordReadings")}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      closeOnBackdropClick={!isPending}
      className="m-4 max-w-[480px]"
    >
      <div className="relative w-full max-w-[480px] rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-3 text-xl font-semibold text-gray-800 dark:text-white/90">
          {t("leases.activateDialog.title")}
        </h4>

        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("leases.activateDialog.hint")}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
          <InfoItem label={t("leases.leaseCode")} value={lease.leaseCode} />
          <InfoItem
            label={t("common.fields.room")}
            value={t("common.roomNumber", { number: lease.roomNumber })}
          />
          <div className="col-span-2">
            <InfoItem
              label={t("leases.term")}
              value={formatLeaseTerm(lease, t, formatDate)}
            />
          </div>
          <InfoItem
            label={t("leases.monthlyRent")}
            value={formatCurrency(lease.monthlyRent)}
          />
          <InfoItem
            label={t("leases.depositAmount")}
            value={formatCurrency(lease.depositAmount)}
          />
          <div className="col-span-2">
            <InfoItem
              label={t("leases.representative")}
              value={representative?.fullName}
            />
          </div>
        </div>

        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-gray-500 dark:text-gray-400">
          <li>{t("leases.activateDialog.termsLocked")}</li>
          <li>
            {t("leases.activateDialog.roomOccupied", {
              room: lease.roomNumber,
            })}
          </li>
          <li>
            {startsInFuture
              ? t("leases.activateDialog.firstInvoiceOnStart")
              : t("leases.activateDialog.firstInvoice")}
          </li>
          {startsInFuture && (
            <li>
              {t("leases.activateDialog.startsOn", {
                date: formatDate(lease.startDate, DateStyle.Date),
              })}
            </li>
          )}
        </ul>

        {activateLeaseMutation.error && (
          <p className="text-error-500 mt-3 text-sm">
            {localizeApiError(activateLeaseMutation.error).message}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button type="button" disabled={isPending} onClick={handleConfirm}>
            {isPending
              ? t("leases.activateDialog.activating")
              : t("leases.activate")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
