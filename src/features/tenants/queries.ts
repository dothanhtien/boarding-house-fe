import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { useOrganizationStore } from "@/store/organizationStore";
import { tenantsApi } from "./api";
import type { Tenant } from "./types";

export const tenantKeys = {
  all: ["tenants"] as const,
  details: () => [...tenantKeys.all, "detail"] as const,
  detail: (organizationId: string | null, userId: string) =>
    [...tenantKeys.details(), organizationId, userId] as const,
};

export function useTenant(userId: string) {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);

  return useQuery<Tenant, ApiError>({
    queryKey: tenantKeys.detail(organizationId, userId),
    queryFn: ({ signal }) => tenantsApi.getTenant(userId, signal),
  });
}
