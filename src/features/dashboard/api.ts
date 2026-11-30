import { api } from "@/lib/axios";
import type { DashboardSummary, GetDashboardSummaryParams } from "./types";

export const dashboardApi = {
  async getSummary(
    params: GetDashboardSummaryParams,
    signal?: AbortSignal,
  ): Promise<DashboardSummary> {
    const res = await api.get<DashboardSummary>("/dashboard/summary", {
      params,
      signal,
    });
    return res.data;
  },
};
