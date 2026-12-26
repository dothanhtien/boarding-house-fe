import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { useOrganizationStore } from "@/store/organizationStore";
import { tenantsApi } from "./api";
import type { GetTenantsParams, GetTenantsResponse, Tenant } from "./types";

export const tenantKeys = {
  all: ["tenants"] as const,
  lists: () => [...tenantKeys.all, "list"] as const,
  list: (organizationId: string | null, params: GetTenantsParams) =>
    [...tenantKeys.lists(), organizationId, params] as const,
  details: () => [...tenantKeys.all, "detail"] as const,
  detail: (organizationId: string | null, userId: string) =>
    [...tenantKeys.details(), organizationId, userId] as const,
};

export function useTenants(params: GetTenantsParams) {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);

  return useQuery<GetTenantsResponse, ApiError>({
    queryKey: tenantKeys.list(organizationId, params),
    queryFn: ({ signal }) => tenantsApi.getTenants(params, signal),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === organizationId ? previousData : undefined,
  });
}

export function useTenant(userId: string) {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);

  return useQuery<Tenant, ApiError>({
    queryKey: tenantKeys.detail(organizationId, userId),
    queryFn: ({ signal }) => tenantsApi.getTenant(userId, signal),
  });
}
