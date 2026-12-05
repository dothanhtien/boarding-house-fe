import React from "react";
import Link from "next/link";
import { ROUTES } from "@/config/routeDefinition";
import { InvoiceStatus } from "@/features/invoices/constants";
import { RoomStatus } from "@/features/rooms/constants";
import { formatCurrency } from "@/utils/currency";
import type { DashboardSummary } from "../types";
import { formatPercent } from "../utils";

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
        className={`mt-2 text-2xl font-semibold ${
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
      <div key={index} className={`${tileClassName} animate-pulse`}>
        <div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="mt-3 h-7 w-32 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="mt-2 h-3 w-28 rounded bg-gray-100 dark:bg-gray-800/60" />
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
  const { rooms, collections, receivables } = summary;
  const lettableRooms = rooms.total - rooms.maintenance;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
      <StatTile
        label="Occupancy"
        value={lettableRooms > 0 ? formatPercent(rooms.occupancyRate) : "—"}
        hint={`${rooms.occupied} of ${lettableRooms} lettable rooms occupied`}
      />
      <StatTile
        label="Vacant rooms"
        value={rooms.available}
        hint={`${rooms.reserved} reserved · ${rooms.maintenance} in maintenance`}
        href={ROUTES.rooms({ propertyId, status: RoomStatus.Available })}
      />
      <StatTile
        label="Collected this month"
        value={formatCurrency(collections.collectedAmount)}
        hint={`${collections.confirmedCount} confirmed payment${
          collections.confirmedCount === 1 ? "" : "s"
        }`}
      />
      <StatTile
        label="Overdue"
        value={formatCurrency(receivables.overdueAmount)}
        hint={`${receivables.overdueInvoiceCount} overdue invoice${
          receivables.overdueInvoiceCount === 1 ? "" : "s"
        }`}
        href={ROUTES.invoices({ propertyId, status: InvoiceStatus.Overdue })}
        highlight={receivables.overdueInvoiceCount > 0}
      />
    </div>
  );
};
