import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";
import type { GetDashboardSummaryParams } from "./types";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  summaries: () => [...dashboardKeys.all, "summary"] as const,
  summary: (params: GetDashboardSummaryParams) =>
    [...dashboardKeys.summaries(), params] as const,
};

export function useDashboardSummary(
  params: GetDashboardSummaryParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: dashboardKeys.summary(params),
    queryFn: ({ signal }) => dashboardApi.getSummary(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
    enabled: options.enabled ?? true,
  });
}
