"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import DatePicker from "@/components/form/DatePicker";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useUpdateLease } from "@/features/leases/mutations";
import type { Lease } from "@/features/leases/types";
import {
  getCurrentTenants,
  getLatestLeftDate,
  validateJoinedDate,
} from "@/features/leases/utils";
import {
  TenantLookupField,
  type SelectedTenant,
} from "@/features/tenants/components/TenantLookupField";

interface AddLeaseTenantModalProps {
  lease: Lease;
  onClose: () => void;
}

export const AddLeaseTenantModal: React.FC<AddLeaseTenantModalProps> = ({
  lease,
  onClose,
}) => {
  const [tenant, setTenant] = useState<SelectedTenant | null>(null);
  const [joinedDate, setJoinedDate] = useState(() => getLatestLeftDate(lease));
  const [dateError, setDateError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const updateLeaseMutation = useUpdateLease();
  const isPending = updateLeaseMutation.isPending;

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleSubmit = () => {
    if (!tenant) return;
    const error = validateJoinedDate(joinedDate, lease);
    setDateError(error);
    if (error) return;
    setGeneralError(null);

    updateLeaseMutation.mutate(
      {
        id: lease.id,
        payload: { tenants: [{ userId: tenant.userId, joinedDate }] },
      },
      {
        onSuccess: () => {
          toast.success(`${tenant.fullName} added to the lease`);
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
      className="m-4 max-w-[560px]"
      closeOnBackdropClick={false}
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
          Add tenant
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Add someone who moves into room {lease.roomNumber} under lease{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {lease.leaseCode}
          </span>
          .
        </p>

        <div className="mt-6 flex flex-col gap-5">
          {generalError && (
            <p className="text-error-500 text-sm">{generalError}</p>
          )}

          {tenant ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                  {tenant.fullName}
                </p>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {[tenant.phone, tenant.email].filter(Boolean).join(" · ")}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  setTenant(null);
                  setGeneralError(null);
                }}
              >
                Change
              </Button>
            </div>
          ) : (
            <TenantLookupField
              excludeUserIds={getCurrentTenants(lease).map((t) => t.userId)}
              onSelect={setTenant}
            />
          )}

          <div>
            <Label htmlFor="joinedDate">
              Move-in date <span className="text-red-500">*</span>
            </Label>
            <DatePicker
              id="joinedDate"
              placeholder="Select a date"
              value={joinedDate}
              minDate={lease.startDate.slice(0, 10)}
              onChange={(_, dateStr) => {
                setJoinedDate(dateStr);
                if (dateError) setDateError(validateJoinedDate(dateStr, lease));
              }}
              disabled={isPending}
              error={!!dateError}
              hint={dateError ?? undefined}
            />
          </div>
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
          <Button
            type="button"
            disabled={!tenant || isPending}
            onClick={handleSubmit}
          >
            {isPending ? "Adding..." : "Add tenant"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
