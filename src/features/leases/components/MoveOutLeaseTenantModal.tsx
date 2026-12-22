"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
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
  const range = useMemo(
    () => getMoveOutDateRange(lease, tenant),
    [lease, tenant],
  );
  const remainingTenants = getCurrentTenants(lease).filter(
    (t) => t.id !== tenant.id,
  );
  const [leftDate, setLeftDate] = useState(range.max);
  const [selectedRepresentativeId, setNewRepresentativeId] = useState(
    remainingTenants.length === 1 ? remainingTenants[0].id : "",
  );
  const newRepresentativeId = remainingTenants.some(
    (t) => t.id === selectedRepresentativeId,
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
    const nextDateError = validateMoveOutDate(leftDate, range);
    const nextRepresentativeError =
      tenant.isRepresentative && !newRepresentativeId
        ? "Choose who becomes the representative"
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
          toast.success(`${tenant.fullName} marked as moved out`);
          onClose();
        },
        onError: (error) => setGeneralError(error.message),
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
          Mark as moved out
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <span className="font-medium text-gray-800 dark:text-white/90">
            {tenant.fullName}
          </span>{" "}
          moves out of room {lease.roomNumber}. The lease stays active for the
          other tenants.
        </p>

        <div className="mt-6 flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          <div>
            <Label htmlFor="leftDate">
              Move-out date <span className="text-red-500">*</span>
            </Label>
            <DatePicker
              id="leftDate"
              placeholder="Select a date"
              value={leftDate}
              minDate={range.min}
              maxDate={range.max}
              onChange={(_, dateStr) => {
                setLeftDate(dateStr);
                if (dateError)
                  setDateError(validateMoveOutDate(dateStr, range));
              }}
              disabled={isPending}
              error={!!dateError}
              hint={dateError ?? undefined}
            />
          </div>

          {tenant.isRepresentative && (
            <div>
              <Label htmlFor="newRepresentative">
                New representative <span className="text-red-500">*</span>
              </Label>
              <Select
                id="newRepresentative"
                placeholder="Select a tenant"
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
                  `${tenant.fullName} is the representative, so someone else has to take over.`}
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
            Cancel
          </Button>
          <Button type="button" disabled={isPending} onClick={handleSubmit}>
            {isPending ? "Saving..." : "Mark as moved out"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
