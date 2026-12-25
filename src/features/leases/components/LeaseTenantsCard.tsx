"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogOut, UserPlus, UserStar } from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Card } from "@/components/ui/card";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { Tooltip } from "@/components/ui/tooltip/Tooltip";
import { ROUTES } from "@/config/routeDefinition";
import { useUpdateLease } from "@/features/leases/mutations";
import type { Lease, LeaseTenant } from "@/features/leases/types";
import {
  buildRepresentativeChanges,
  canManageLeaseTenants,
  getCurrentTenants,
  getMaxCurrentTenants,
} from "@/features/leases/utils";
import { DateFormat, formatDate } from "@/utils/date";
import { AddLeaseTenantModal } from "./AddLeaseTenantModal";
import { MoveOutLeaseTenantModal } from "./MoveOutLeaseTenantModal";

interface LeaseTenantsCardProps {
  lease: Lease;
  capacity?: number | null;
}

type OpenDialog = { type: "add" } | { type: "moveOut"; tenantId: string };

const actionClassName =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-400 dark:hover:bg-white/5";

export const LeaseTenantsCard: React.FC<LeaseTenantsCardProps> = ({
  lease,
  capacity,
}) => {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);
  const updateLeaseMutation = useUpdateLease();
  const isPending = updateLeaseMutation.isPending;

  const canManage = canManageLeaseTenants(lease);
  const currentCount = getCurrentTenants(lease).length;
  const isFull = currentCount >= getMaxCurrentTenants(capacity);
  const movingOutTenant =
    dialog?.type === "moveOut"
      ? lease.tenants.find(
          (tenant) => tenant.id === dialog.tenantId && tenant.leftDate === null,
        )
      : undefined;

  const handleMakeRepresentative = (tenant: LeaseTenant) => {
    updateLeaseMutation.mutate(
      {
        id: lease.id,
        payload: { tenants: buildRepresentativeChanges(lease, tenant.id) },
      },
      {
        onSuccess: () =>
          toast.success(`${tenant.fullName} is now the representative`),
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const addButton = (
    <Button
      type="button"
      size="sm"
      variant="outline"
      startIcon={<UserPlus className="h-4 w-4" aria-hidden />}
      disabled={isFull || isPending}
      onClick={() => setDialog({ type: "add" })}
    >
      Add tenant
    </Button>
  );

  return (
    <Card>
      <div className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
        <div className="flex items-center gap-3">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Tenants
          </h4>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({canManage ? currentCount : lease.tenants.length}
            {canManage && capacity != null && ` / ${capacity}`})
          </span>
        </div>
        {canManage &&
          (isFull ? (
            <Tooltip content="The room is full">{addButton}</Tooltip>
          ) : (
            addButton
          ))}
      </div>

      {lease.tenants.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No tenants yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lease.tenants.map((tenant) => {
            const hasMovedOut = tenant.leftDate !== null;
            const isLastCurrent = !hasMovedOut && currentCount === 1;

            return (
              <li
                key={tenant.id}
                className={`grid grid-cols-2 items-center gap-4 rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800 ${
                  canManage
                    ? "sm:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)_120px_120px_72px]"
                    : "sm:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)_120px_120px]"
                }`}
              >
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={ROUTES.tenantDetail(tenant.userId)}
                      className="text-brand-500 hover:text-brand-600 truncate text-sm font-medium hover:underline"
                    >
                      {tenant.fullName}
                    </Link>
                    {tenant.isRepresentative && (
                      <Badge size="sm" color="primary">
                        Representative
                      </Badge>
                    )}
                    {hasMovedOut && (
                      <Badge size="sm" color="light">
                        Moved out
                      </Badge>
                    )}
                  </div>
                </div>
                <InfoItem label="Phone" value={tenant.phone} />
                <div className="min-w-0">
                  <InfoItem
                    label="Email"
                    value={
                      tenant.email && (
                        <span className="block truncate" title={tenant.email}>
                          {tenant.email}
                        </span>
                      )
                    }
                  />
                </div>
                <InfoItem
                  label="Joined"
                  value={
                    tenant.joinedDate
                      ? formatDate(tenant.joinedDate, DateFormat.Date)
                      : "Start date"
                  }
                />
                <InfoItem
                  label="Left"
                  value={
                    tenant.leftDate
                      ? formatDate(tenant.leftDate, DateFormat.Date)
                      : null
                  }
                />

                {canManage && (
                  <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-1">
                    {!hasMovedOut && !tenant.isRepresentative && (
                      <Tooltip content="Make representative">
                        <button
                          type="button"
                          aria-label={`Make ${tenant.fullName} the representative`}
                          disabled={isPending}
                          onClick={() => handleMakeRepresentative(tenant)}
                          className={actionClassName}
                        >
                          <UserStar className="h-4 w-4" aria-hidden />
                        </button>
                      </Tooltip>
                    )}
                    {!hasMovedOut && (
                      <Tooltip
                        content={
                          isLastCurrent
                            ? "Last tenant: terminate the lease instead"
                            : "Mark as moved out"
                        }
                      >
                        <button
                          type="button"
                          aria-label={`Mark ${tenant.fullName} as moved out`}
                          disabled={isLastCurrent || isPending}
                          onClick={() =>
                            setDialog({ type: "moveOut", tenantId: tenant.id })
                          }
                          className={actionClassName}
                        >
                          <LogOut className="h-4 w-4" aria-hidden />
                        </button>
                      </Tooltip>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {dialog?.type === "add" && (
        <AddLeaseTenantModal lease={lease} onClose={closeDialog} />
      )}
      {movingOutTenant && (
        <MoveOutLeaseTenantModal
          lease={lease}
          tenant={movingOutTenant}
          onClose={closeDialog}
        />
      )}
    </Card>
  );
};
