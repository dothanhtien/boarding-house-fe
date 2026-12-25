import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { tenantsApi } from "./api";
import type { Tenant } from "./types";

export const tenantKeys = {
  all: ["tenants"] as const,
  details: () => [...tenantKeys.all, "detail"] as const,
  detail: (userId: string) => [...tenantKeys.details(), userId] as const,
};

export function useTenant(userId: string) {
  return useQuery<Tenant, ApiError>({
    queryKey: tenantKeys.detail(userId),
    queryFn: ({ signal }) => tenantsApi.getTenant(userId, signal),
  });
}
