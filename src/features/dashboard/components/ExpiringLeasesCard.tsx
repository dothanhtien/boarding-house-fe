import React from "react";
import Link from "next/link";
import Badge from "@/components/ui/badge/Badge";
import { ROUTES } from "@/config/routeDefinition";
import { LeaseStatus } from "@/features/leases/constants";
import { DateFormat, formatDate } from "@/utils/date";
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
  const { expiringSoon, expiringLeases } = leases;
  const hiddenCount = expiringSoon - expiringLeases.length;

  return (
    <DashboardCard
      title="Leases ending soon"
      subtitle={`${expiringSoon} active lease${
        expiringSoon === 1 ? "" : "s"
      } ending within ${EXPIRING_LEASE_WINDOW_DAYS} days or already past the end date`}
    >
      {expiringLeases.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          No leases ending in the next {EXPIRING_LEASE_WINDOW_DAYS} days.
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
                      {lease.propertyName} · Room {lease.roomNumber}
                      {lease.representativeName
                        ? ` · ${lease.representativeName}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(lease.endDate, DateFormat.Date)}
                    </span>
                    <Badge size="sm" color={daysLeftColor(days)}>
                      {formatDaysLeft(days)}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
          {hiddenCount > 0 && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              And {hiddenCount} more.{" "}
              <Link
                href={ROUTES.leases({ propertyId, status: LeaseStatus.Active })}
                className={dashboardLinkClassName}
              >
                View leases
              </Link>
            </p>
          )}
        </>
      )}
    </DashboardCard>
  );
};
