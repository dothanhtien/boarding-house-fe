"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatusBadge } from "@/features/leases/components/LeaseStatusBadge";
import { formatLeaseTerm } from "@/features/leases/utils";
import type { TenantLease } from "@/features/tenants/types";
import { useOrganizationStore } from "@/store/organizationStore";

const ROW_GRID = "md:grid-cols-[minmax(0,1fr)_140px_220px_96px] md:gap-y-0";

interface TenantLeasesCardProps {
  leases: TenantLease[];
}

export const TenantLeasesCard: React.FC<TenantLeasesCardProps> = ({
  leases,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const selectedOrganizationId = useOrganizationStore(
    (state) => state.selectedOrganizationId,
  );

  return (
    <Card>
      <div className="mb-5 flex items-center gap-3 lg:mb-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {t("tenants.leases")}
        </h4>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          ({leases.length})
        </span>
      </div>

      {leases.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("tenants.noLeases")}
        </p>
      ) : (
        <div>
          <div
            className={`${ROW_GRID} hidden gap-x-4 px-4 pb-2 text-xs font-medium text-gray-500 md:grid dark:text-gray-400`}
          >
            <span>{t("common.fields.lease")}</span>
            <span>{t("common.fields.room")}</span>
            <span>{t("tenants.term")}</span>
            <span>{t("common.fields.status")}</span>
          </div>

          <ul className="flex flex-col gap-3">
            {leases.map((lease) => (
              <li
                key={lease.leaseId}
                className={`${ROW_GRID} grid grid-cols-2 items-center gap-x-4 gap-y-2 rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800`}
              >
                <div className="col-span-2 min-w-0 md:col-span-1">
                  {/* The lease page only opens leases of the selected organization. */}
                  {lease.organizationId === selectedOrganizationId ? (
                    <Link
                      href={ROUTES.leaseDetail(lease.leaseId)}
                      className="text-brand-500 hover:text-brand-600 block truncate text-sm font-medium"
                    >
                      {lease.leaseCode}
                    </Link>
                  ) : (
                    <>
                      <p className="truncate text-sm font-medium text-gray-800 dark:text-white/90">
                        {lease.leaseCode}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("tenants.inAnotherOrganization")}
                      </p>
                    </>
                  )}
                </div>
                <p className="col-span-2 truncate text-sm text-gray-800 md:col-span-1 dark:text-white/90">
                  {t("common.roomNumber", { number: lease.roomNumber })}
                </p>
                <p className="text-sm text-gray-800 dark:text-white/90">
                  {formatLeaseTerm(lease, t, formatDate)}
                </p>
                <div>
                  <LeaseStatusBadge status={lease.status} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};
