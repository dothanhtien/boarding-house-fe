"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { useTheme } from "@/context/ThemeContext";
import { formatCurrency } from "@/utils/currency";
import { formatMonth } from "@/utils/month";
import { formatCompactAmount } from "@/utils/number";
import {
  DEFAULT_REVENUE_RANGE,
  REVENUE_RANGE_OPTIONS,
  type RevenueRange,
} from "../constants";
import { useDashboardRevenue } from "../queries";
import { getRevenueRange } from "../utils";
import { DashboardCard } from "./DashboardCard";

const CHART_HEIGHT = 300;

export const RevenueChartSkeleton: React.FC = () => (
  <div style={{ height: CHART_HEIGHT }}>
    <Skeleton className="h-full w-full rounded-xl" />
  </div>
);

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="px-3">
      <RevenueChartSkeleton />
    </div>
  ),
});

const SERIES = [
  { key: "invoicedAmount", color: "#465fff" },
  { key: "collectedAmount", color: "#12b76a" },
  { key: "outstandingAmount", color: "#f79009" },
] as const;

interface RevenueChartCardProps {
  month: string;
  propertyId?: string;
}

export const RevenueChartCard: React.FC<RevenueChartCardProps> = ({
  month,
  propertyId,
}) => {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const localizeApiError = useLocalizeApiError();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [range, setRange] = useState<RevenueRange>(DEFAULT_REVENUE_RANGE);

  const { data, isLoading, isFetching, error } = useDashboardRevenue({
    propertyId,
    ...getRevenueRange(month, range),
  });
  const months = data ?? [];

  const axisLabelColor = isDark ? "#98a2b3" : "#667085";
  const options: ApexOptions = {
    chart: {
      type: "bar",
      fontFamily: "Lexend, sans-serif",
      toolbar: { show: false },
      zoom: { enabled: false },
      background: "transparent",
    },
    theme: { mode: isDark ? "dark" : "light" },
    colors: SERIES.map((series) => series.color),
    plotOptions: {
      bar: {
        columnWidth: range <= 3 ? "35%" : "55%",
        borderRadius: 4,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    legend: {
      position: "top",
      horizontalAlign: "left",
      fontFamily: "Lexend",
      labels: { colors: axisLabelColor },
      markers: { size: 5, shape: "circle" },
    },
    xaxis: {
      categories: months.map((item) => formatMonth(item.month)),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: axisLabelColor } },
    },
    yaxis: {
      labels: {
        formatter: (value: number) => formatCompactAmount(value, locale),
        style: { colors: [axisLabelColor] },
      },
    },
    grid: {
      borderColor: isDark ? "#1d2939" : "#f2f4f7",
      yaxis: { lines: { show: true } },
      padding: { right: -11 },
    },
    fill: { opacity: 1 },
    states: { hover: { filter: { type: "darken" } } },
    tooltip: {
      shared: true,
      intersect: false,
      theme: isDark ? "dark" : "light",
      y: { formatter: (value: number) => formatCurrency(value) },
    },
  };

  const series = SERIES.map(({ key }) => ({
    name: t(`revenue.series.${key}`),
    data: months.map((item) => item[key]),
  }));

  const renderChart = () => {
    if (error && !data) {
      return (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      );
    }
    if (isLoading) {
      return (
        <SkeletonRegion label={t("revenue.loading")}>
          <RevenueChartSkeleton />
        </SkeletonRegion>
      );
    }
    return (
      <>
        {error && (
          <p className="text-error-500 mb-3 text-sm">
            {t("revenue.refreshFailed", {
              message: localizeApiError(error).message,
            })}
          </p>
        )}
        <div
          className={`custom-scrollbar -mx-3 overflow-x-auto transition-opacity ${
            isFetching || error ? "opacity-60" : ""
          }`}
        >
          <div className={range <= 3 ? undefined : "min-w-[560px]"}>
            <ReactApexChart
              key={theme}
              options={options}
              series={series}
              type="bar"
              height={CHART_HEIGHT}
            />
          </div>
        </div>
      </>
    );
  };

  return (
    <DashboardCard
      title={t("revenue.title")}
      subtitle={t("revenue.hint", { count: range, month: formatMonth(month) })}
      toolbar={
        <div className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900">
          {REVENUE_RANGE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={range === option}
              onClick={() => setRange(option)}
              className={`text-theme-sm rounded-md px-3 py-1.5 font-medium hover:text-gray-900 dark:hover:text-white ${
                range === option
                  ? "shadow-theme-xs bg-white text-gray-900 dark:bg-gray-800 dark:text-white"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              {t("revenue.rangeShort", { months: option })}
            </button>
          ))}
        </div>
      }
    >
      {renderChart()}

      <p className="text-theme-xs mt-3 text-gray-500 dark:text-gray-400">
        {t("revenue.explanation")}
      </p>
    </DashboardCard>
  );
};
