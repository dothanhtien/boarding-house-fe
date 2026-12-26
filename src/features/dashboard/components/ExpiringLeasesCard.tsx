import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import Badge from "@/components/ui/badge/Badge";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { DateStyle } from "@/utils/date";
import {
  EXPIRING_LEASE_WARNING_DAYS,
  EXPIRING_LEASE_WINDOW_DAYS,
} from "../constants";
import type { DashboardLeases } from "../types";
import { formatDaysLeft, getDaysUntil } from "../utils";
import { DashboardCard, dashboardLinkClassName } from "./DashboardCard";

interface ExpiringLeasesCardProps {
  leases: DashboardLeases;
  today: string;
  propertyId?: string;
}

const daysLeftColor = (days: number) => {
  if (days < 0) return "error" as const;
  if (days <= EXPIRING_LEASE_WARNING_DAYS) return "warning" as const;
  return "light" as const;
};

export const ExpiringLeasesCard: React.FC<ExpiringLeasesCardProps> = ({
  leases,
  today,
  propertyId,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const { expiringSoon, expiringLeases } = leases;
  const hiddenCount = expiringSoon - expiringLeases.length;

  return (
    <DashboardCard
      title={t("dashboard.expiring.title")}
      subtitle={t("dashboard.expiring.hint", {
        count: expiringSoon,
        days: EXPIRING_LEASE_WINDOW_DAYS,
      })}
    >
      {expiringLeases.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          {t("dashboard.expiring.none", { days: EXPIRING_LEASE_WINDOW_DAYS })}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {expiringLeases.map((lease) => {
              const days = getDaysUntil(lease.endDate, today);
              return (
                <li
                  key={lease.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <Link
                      href={ROUTES.leaseDetail(lease.id)}
                      className={dashboardLinkClassName}
                    >
                      {lease.leaseCode}
                    </Link>
                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                      {lease.representativeName
                        ? t("dashboard.expiring.locationWithName", {
                            property: lease.propertyName,
                            room: lease.roomNumber,
                            name: lease.representativeName,
                          })
                        : t("dashboard.expiring.location", {
                            property: lease.propertyName,
                            room: lease.roomNumber,
                          })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(lease.endDate, DateStyle.Date)}
                    </span>
                    <Badge size="sm" color={daysLeftColor(days)}>
                      {formatDaysLeft(days, t)}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
          {hiddenCount > 0 && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {t.rich("dashboard.expiring.more", {
                count: hiddenCount,
                link: (chunks) => (
                  <Link
                    href={ROUTES.leases({
                      propertyId,
                      status: LeaseStatus.Active,
                    })}
                    className={dashboardLinkClassName}
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          )}
        </>
      )}
    </DashboardCard>
  );
};
