import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";
import type {
  GetDashboardRevenueParams,
  GetDashboardSummaryParams,
} from "./types";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summaries: () => [...dashboardKeys.all, "summary"] as const,
  summary: (params: GetDashboardSummaryParams) =>
    [...dashboardKeys.summaries(), params] as const,
  revenues: () => [...dashboardKeys.all, "revenue"] as const,
  revenue: (params: GetDashboardRevenueParams) =>
    [...dashboardKeys.revenues(), params] as const,
};

export function useDashboardSummary(
  params: GetDashboardSummaryParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: dashboardKeys.summary(params),
    queryFn: ({ signal }) => dashboardApi.getSummary(params, signal),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2].propertyId === params.propertyId
        ? previousData
        : undefined,
    staleTime: 0,
    enabled: options.enabled ?? true,
  });
}

export function useDashboardRevenue(params: GetDashboardRevenueParams) {
  return useQuery({
    queryKey: dashboardKeys.revenue(params),
    queryFn: ({ signal }) => dashboardApi.getRevenue(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
