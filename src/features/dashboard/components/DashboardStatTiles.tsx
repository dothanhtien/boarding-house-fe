import React from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import { PaymentStatus } from "@/features/payments/constants";
import { formatCurrency } from "@/utils/currency";
import { formatPercent } from "@/utils/number";
import type { DashboardSummary } from "../types";

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  hint: React.ReactNode;
  href?: string;
  highlight?: boolean;
}

const tileClassName =
  "block rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3";

const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  hint,
  href,
  highlight = false,
}) => {
  const content = (
    <>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p
        className={`mt-2 text-2xl font-semibold xl:text-lg 2xl:text-2xl ${
          highlight
            ? "text-error-600 dark:text-error-500"
            : "text-gray-800 dark:text-white/90"
        }`}
      >
        {value}
      </p>
      <p className="text-theme-xs mt-1 text-gray-500 dark:text-gray-400">
        {hint}
      </p>
    </>
  );

  if (!href) return <div className={tileClassName}>{content}</div>;

  return (
    <Link
      href={href}
      className={`${tileClassName} hover:border-brand-300 dark:hover:border-brand-800 transition`}
    >
      {content}
    </Link>
  );
};

export const DashboardStatTilesSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className={tileClassName}>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-3 h-7 w-32" />
        <Skeleton className="mt-2 h-3 w-28" />
      </div>
    ))}
  </div>
);

interface DashboardStatTilesProps {
  summary: DashboardSummary;
  propertyId?: string;
}

export const DashboardStatTiles: React.FC<DashboardStatTilesProps> = ({
  summary,
  propertyId,
}) => {
  const t = useTranslations("dashboard");
  const locale = useLocale();

  const { rooms, collections, receivables } = summary;
  const lettableRooms = rooms.total - rooms.maintenance;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
      <StatTile
        label={t("occupancy")}
        value={
          lettableRooms > 0 ? formatPercent(rooms.occupancyRate, locale) : "—"
        }
        hint={t("occupancyHint", {
          occupied: rooms.occupied,
          total: lettableRooms,
        })}
      />
      <StatTile
        label={t("collectedThisMonth")}
        value={formatCurrency(collections.collectedAmount)}
        hint={t("confirmedPayments", { count: collections.confirmedCount })}
      />
      <StatTile
        label={t("finance.awaiting")}
        value={formatCurrency(collections.awaitingConfirmationAmount)}
        hint={t("finance.awaitingHint", {
          count: collections.awaitingConfirmationCount,
        })}
        href={ROUTES.payments({ propertyId, status: PaymentStatus.Pending })}
      />
      <StatTile
        label={t("overdue")}
        value={formatCurrency(receivables.overdueAmount)}
        hint={t("overdueHint", {
          count: receivables.overdueInvoiceCount,
          unpaid: formatCurrency(receivables.outstandingAmount),
        })}
        href={ROUTES.invoices({ propertyId, status: InvoiceStatus.Overdue })}
        highlight={receivables.overdueInvoiceCount > 0}
      />
    </div>
  );
};
