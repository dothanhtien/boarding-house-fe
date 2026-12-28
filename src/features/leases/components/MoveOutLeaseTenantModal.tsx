"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useUpdateLease } from "@/features/leases/mutations";
import type { Lease, LeaseTenant } from "@/features/leases/types";
import {
  buildMoveOutChanges,
  getCurrentTenants,
  getMoveOutDateRange,
  validateMoveOutDate,
} from "@/features/leases/utils";

interface MoveOutLeaseTenantModalProps {
  lease: Lease;
  tenant: LeaseTenant;
  onClose: () => void;
}

export const MoveOutLeaseTenantModal: React.FC<
  MoveOutLeaseTenantModalProps
> = ({ lease, tenant, onClose }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const range = useMemo(
    () => getMoveOutDateRange(lease, tenant),
    [lease, tenant],
  );
  const remainingTenants = getCurrentTenants(lease).filter(
    (item) => item.id !== tenant.id,
  );
  const [leftDate, setLeftDate] = useState(range.max);
  const [selectedRepresentativeId, setNewRepresentativeId] = useState(
    remainingTenants.length === 1 ? remainingTenants[0].id : "",
  );
  const newRepresentativeId = remainingTenants.some(
    (item) => item.id === selectedRepresentativeId,
  )
    ? selectedRepresentativeId
    : "";
  const [dateError, setDateError] = useState<string | null>(null);
  const [representativeError, setRepresentativeError] = useState<string | null>(
    null,
  );
  const [generalError, setGeneralError] = useState<string | null>(null);
  const updateLeaseMutation = useUpdateLease();
  const isPending = updateLeaseMutation.isPending;

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleSubmit = () => {
    const nextDateError = validateMoveOutDate(leftDate, range, t, formatDate);
    const nextRepresentativeError =
      tenant.isRepresentative && !newRepresentativeId
        ? t("leases.moveOut.chooseRepresentative")
        : null;
    setDateError(nextDateError);
    setRepresentativeError(nextRepresentativeError);
    if (nextDateError || nextRepresentativeError) return;
    setGeneralError(null);

    updateLeaseMutation.mutate(
      {
        id: lease.id,
        payload: {
          tenants: buildMoveOutChanges(tenant, leftDate, newRepresentativeId),
        },
      },
      {
        onSuccess: () => {
          toast.success(t("leases.moveOut.done", { name: tenant.fullName }));
          onClose();
        },
        onError: (error) => setGeneralError(localizeApiError(error).message),
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[520px]"
      closeOnBackdropClick={false}
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
          {t("leases.tenantsCard.markMovedOut")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t.rich("leases.moveOut.hint", {
            name: tenant.fullName,
            room: lease.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </p>

        <div className="mt-6 flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="leftDate">
              {t("leases.moveOut.date")} <span className="text-red-500">*</span>
            </Label>
            <DatePicker
              id="leftDate"
              placeholder={t("common.selectDate")}
              value={leftDate}
              minDate={range.min}
              maxDate={range.max}
              onChange={(_, dateStr) => {
                setLeftDate(dateStr);
                if (dateError)
                  setDateError(
                    validateMoveOutDate(dateStr, range, t, formatDate),
                  );
              }}
              disabled={isPending}
              error={!!dateError}
              hint={dateError ?? undefined}
            />
          </div>

          {tenant.isRepresentative && (
            <div>
              <Label htmlFor="newRepresentative">
                {t("leases.moveOut.newRepresentative")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Select
                id="newRepresentative"
                placeholder={t("leases.moveOut.selectTenant")}
                options={remainingTenants.map((t) => ({
                  value: t.id,
                  label: t.fullName,
                }))}
                value={newRepresentativeId}
                onChange={(value) => {
                  setNewRepresentativeId(value);
                  setRepresentativeError(null);
                }}
                disabled={isPending}
                error={!!representativeError}
              />
              <p
                className={`mt-1.5 text-xs ${
                  representativeError
                    ? "text-error-500"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {representativeError ??
                  t("leases.moveOut.representativeHint", {
                    name: tenant.fullName,
                  })}
              </p>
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
          <Button type="button" disabled={isPending} onClick={handleSubmit}>
            {isPending
              ? t("common.actions.saving")
              : t("leases.tenantsCard.markMovedOut")}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
