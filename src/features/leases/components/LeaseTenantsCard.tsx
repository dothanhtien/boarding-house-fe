"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { LogOut, UserPlus, UserStar } from "lucide-react";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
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
import { DateStyle } from "@/utils/date";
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
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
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
          toast.success(
            t("leases.tenantsCard.madeRepresentative", {
              name: tenant.fullName,
            }),
          ),
        onError: (error) => toast.error(localizeApiError(error).message),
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
      {t("leases.addTenant.title")}
    </Button>
  );

  return (
    <Card>
      <div className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
        <div className="flex items-center gap-3">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("leases.tenants")}
          </h4>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({canManage ? currentCount : lease.tenants.length}
            {canManage && capacity != null && ` / ${capacity}`})
          </span>
        </div>
        {canManage &&
          (isFull ? (
            <Tooltip content={t("leases.tenantsCard.roomFull")}>
              {addButton}
            </Tooltip>
          ) : (
            addButton
          ))}
      </div>

      {lease.tenants.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("leases.noTenantsYet")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lease.tenants.map((tenant) => {
            const hasMovedOut = tenant.leftDate !== null;
            const isLastCurrent = !hasMovedOut && currentCount === 1;

            return (
              <li
                key={tenant.id}
                className={`grid grid-cols-2 items-center gap-4 rounded-lg border border-gray-200 px-4 py-3 sm:grid-cols-4 dark:border-gray-800 ${
                  canManage
                    ? "xl:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)_120px_120px_72px]"
                    : "xl:grid-cols-[minmax(0,1fr)_140px_minmax(0,1fr)_120px_120px]"
                }`}
              >
                <div className="col-span-full min-w-0 xl:col-span-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Link
                      href={ROUTES.tenantDetail(tenant.userId)}
                      className="text-brand-500 hover:text-brand-600 truncate text-sm font-medium hover:underline"
                    >
                      {tenant.fullName}
                    </Link>
                    {tenant.isRepresentative && (
                      <Badge size="sm" color="primary">
                        {t("leases.representative")}
                      </Badge>
                    )}
                    {hasMovedOut && (
                      <Badge size="sm" color="light">
                        {t("leases.tenantsCard.movedOut")}
                      </Badge>
                    )}
                  </div>
                </div>
                <InfoItem
                  label={t("common.fields.phone")}
                  value={tenant.phone}
                />
                <div className="min-w-0">
                  <InfoItem
                    label={t("common.fields.email")}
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
                  label={t("leases.tenantsCard.joined")}
                  value={
                    tenant.joinedDate
                      ? formatDate(tenant.joinedDate, DateStyle.Date)
                      : t("leases.startDate")
                  }
                />
                <InfoItem
                  label={t("leases.tenantsCard.left")}
                  value={
                    tenant.leftDate
                      ? formatDate(tenant.leftDate, DateStyle.Date)
                      : null
                  }
                />

                {canManage && (
                  <div className="col-span-full flex items-center justify-end gap-1 xl:col-span-1">
                    {!hasMovedOut && !tenant.isRepresentative && (
                      <Tooltip
                        content={t("leases.tenantsCard.makeRepresentative")}
                      >
                        <button
                          type="button"
                          aria-label={t(
                            "leases.tenantsCard.makeNamedRepresentative",
                            { name: tenant.fullName },
                          )}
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
                            ? t("leases.tenantsCard.lastTenant")
                            : t("leases.tenantsCard.markMovedOut")
                        }
                      >
                        <button
                          type="button"
                          aria-label={t(
                            "leases.tenantsCard.markNamedMovedOut",
                            { name: tenant.fullName },
                          )}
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
