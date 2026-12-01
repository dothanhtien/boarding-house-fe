import { api } from "@/lib/axios";
import type {
  DashboardMonthlyRevenue,
  DashboardSummary,
  GetDashboardRevenueParams,
  GetDashboardSummaryParams,
} from "./types";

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

  async getRevenue(
    params: GetDashboardRevenueParams,
    signal?: AbortSignal,
  ): Promise<DashboardMonthlyRevenue[]> {
    const res = await api.get<DashboardMonthlyRevenue[]>("/dashboard/revenue", {
      params,
      signal,
    });
    return res.data;
  },
};
