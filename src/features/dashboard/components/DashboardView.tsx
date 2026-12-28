"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import { InvoiceMonthSelect } from "@/features/invoices/components/InvoiceMonthSelect";
import { usePropertyLookup } from "@/features/properties/queries";
import { useUserRole } from "@/hooks/useUserRole";
import { getUtcToday } from "@/utils/date";
import { getCurrentUtcMonth, toBillingMonth } from "@/utils/month";
import { DASHBOARD_MONTH_LOOKBACK } from "../constants";
import { useDashboardSummary } from "../queries";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { DashboardStatTiles } from "./DashboardStatTiles";
import { ExpiringLeasesCard } from "./ExpiringLeasesCard";
import { MonthFinanceCard } from "./MonthFinanceCard";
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
  const t = useTranslations("dashboard");
  const { selectedOrganizationId } = useUserRole();

  if (!selectedOrganizationId) {
    return (
      <div>
        <PageTitle title={t("title")} />
        <Message>{t("selectOrganization")}</Message>
      </div>
    );
  }

  return <OrganizationDashboard key={selectedOrganizationId} />;
};

const OrganizationDashboard: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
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
      return <Message tone="error">{localizeApiError(error).message}</Message>;
    if (isLoading || !summary) return <DashboardSkeleton />;

    return (
      <div
        className={`space-y-4 transition-opacity md:space-y-6 ${
          isFetching ? "opacity-60" : ""
        }`}
      >
        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <DashboardStatTiles summary={summary} propertyId={selectedPropertyId} />

        <RevenueChartCard month={month} propertyId={selectedPropertyId} />

        <div className="grid grid-cols-1 gap-4 md:gap-6 xl:grid-cols-[7fr_5fr]">
          <MonthFinanceCard
            month={summary.month}
            billing={summary.billing}
            propertyId={selectedPropertyId}
          />
          <RoomsCard rooms={summary.rooms} propertyId={selectedPropertyId} />
        </div>

        <ExpiringLeasesCard leases={summary.leases} today={getUtcToday()} />
      </div>
    );
  };

  return (
    <div>
      <PageTitle title={t("dashboard.title")} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center md:mb-6">
        <Label htmlFor="dashboardPropertyFilter" className="sr-only">
          {t("common.fields.property")}
        </Label>
        <Select
          id="dashboardPropertyFilter"
          className="sm:w-56"
          options={properties.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          placeholder={t("common.allProperties")}
          value={propertyId}
          onChange={setPropertyId}
        />
        <Label htmlFor="dashboardMonthFilter" className="sr-only">
          {t("dashboard.month")}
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
