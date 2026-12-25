import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/axios";
import { tenantProfileKeys } from "@/features/tenant-profiles/queries";
import type {
  TenantProfile,
  UpdateTenantProfilePayload,
} from "@/features/tenant-profiles/types";
import { tenantsApi } from "./api";
import { tenantKeys } from "./queries";
import type {
  CreateTenantPayload,
  LookupTenantParams,
  Tenant,
  TenantLookupResult,
} from "./types";

export function useLookupTenant() {
  return useMutation<TenantLookupResult, ApiError, LookupTenantParams>({
    mutationFn: (params) => tenantsApi.lookupTenant(params),
  });
}

export function useCreateTenant() {
  return useMutation<Tenant, ApiError, CreateTenantPayload>({
    mutationFn: (payload) => tenantsApi.createTenant(payload),
  });
}

export function useUpdateTenantProfile(userId: string) {
  const queryClient = useQueryClient();

  return useMutation<TenantProfile, ApiError, UpdateTenantProfilePayload>({
    mutationFn: (payload) => tenantsApi.updateTenantProfile(userId, payload),
    async onSuccess(profile) {
      const detailKey = tenantKeys.detail(userId);
      await queryClient.cancelQueries({ queryKey: detailKey });
      queryClient.setQueryData<Tenant>(
        detailKey,
        (tenant) => tenant && { ...tenant, profile },
      );
      queryClient.invalidateQueries({ queryKey: tenantProfileKeys.mine() });
    },
  });
}
