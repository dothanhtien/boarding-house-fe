"use client";

import React, { useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import { InvoiceMonthSelect } from "@/features/invoices/components/InvoiceMonthSelect";
import { usePropertyLookup } from "@/features/properties/queries";
import { useUserRole } from "@/hooks/useUserRole";
import { getUtcToday } from "@/utils/date";
import { getCurrentUtcMonth, toBillingMonth } from "@/utils/month";
import { DASHBOARD_MONTH_LOOKBACK } from "../constants";
import { useDashboardSummary } from "../queries";
import {
  DashboardStatTiles,
  DashboardStatTilesSkeleton,
} from "./DashboardStatTiles";
import { ExpiringLeasesCard } from "./ExpiringLeasesCard";
import { MonthFinanceCard } from "./MonthFinanceCard";
import { ReceivablesCard } from "./ReceivablesCard";
import { RevenueChartCard } from "./RevenueChartCard";
import { RoomsCard } from "./RoomsCard";

const Message: React.FC<{ children: React.ReactNode; tone?: "error" }> = ({
  children,
  tone,
}) => (
  <div
    className={`rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center text-sm dark:border-gray-700 ${
      tone === "error" ? "text-error-500" : "text-gray-500 dark:text-gray-400"
    }`}
  >
    {children}
  </div>
);

export const DashboardView: React.FC = () => {
  const { selectedOrganizationId } = useUserRole();

  if (!selectedOrganizationId) {
    return (
      <div>
        <PageBreadcrumb pageTitle="Dashboard" />
        <Message>
          Select an organization in the header to see its overview.
        </Message>
      </div>
    );
  }

  return <OrganizationDashboard key={selectedOrganizationId} />;
};

const OrganizationDashboard: React.FC = () => {
  const [propertyId, setPropertyId] = useState("");
  const [month, setMonth] = useState(getCurrentUtcMonth);

  const { data: properties = [] } = usePropertyLookup();
  const {
    data: summary,
    isLoading,
    isFetching,
    error,
  } = useDashboardSummary({
    propertyId: propertyId || undefined,
    month: toBillingMonth(month),
  });
  const selectedPropertyId = propertyId || undefined;

  const renderContent = () => {
    if (error && !summary)
      return <Message tone="error">{error.message}</Message>;
    if (isLoading || !summary) return <DashboardStatTilesSkeleton />;

    return (
      <div
        className={`space-y-4 transition-opacity md:space-y-6 ${
          isFetching ? "opacity-60" : ""
        }`}
      >
        {error && <p className="text-error-500 text-sm">{error.message}</p>}

        <DashboardStatTiles summary={summary} propertyId={selectedPropertyId} />

        <RevenueChartCard month={month} propertyId={selectedPropertyId} />

        <div className="grid grid-cols-12 gap-4 md:gap-6">
          <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-7">
            <MonthFinanceCard
              month={summary.month}
              billing={summary.billing}
              collections={summary.collections}
              propertyId={selectedPropertyId}
            />
            <ExpiringLeasesCard
              leases={summary.leases}
              today={getUtcToday()}
              propertyId={selectedPropertyId}
            />
          </div>
          <div className="col-span-12 space-y-4 md:space-y-6 xl:col-span-5">
            <ReceivablesCard
              receivables={summary.receivables}
              propertyId={selectedPropertyId}
            />
            <RoomsCard
              rooms={summary.rooms}
              leases={summary.leases}
              propertyId={selectedPropertyId}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <PageBreadcrumb pageTitle="Dashboard" />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center md:mb-6">
        <Label htmlFor="dashboardPropertyFilter" className="sr-only">
          Property
        </Label>
        <Select
          id="dashboardPropertyFilter"
          className="sm:w-56"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder="All properties"
          value={propertyId}
          onChange={setPropertyId}
        />
        <Label htmlFor="dashboardMonthFilter" className="sr-only">
          Month
        </Label>
        <InvoiceMonthSelect
          id="dashboardMonthFilter"
          className="sm:w-40"
          lookback={DASHBOARD_MONTH_LOOKBACK}
          value={month}
          onChange={setMonth}
        />
      </div>

      {renderContent()}
    </div>
  );
};
