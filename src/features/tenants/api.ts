import { api } from "@/lib/axios";
import type {
  TenantProfile,
  UpdateTenantProfilePayload,
} from "@/features/tenant-profiles/types";
import type {
  CreateTenantPayload,
  GetTenantsParams,
  GetTenantsResponse,
  LookupTenantParams,
  Tenant,
  TenantLookupResult,
} from "./types";

export const tenantsApi = {
  async getTenants(
    params: GetTenantsParams,
    signal?: AbortSignal,
  ): Promise<GetTenantsResponse> {
    const res = await api.get<GetTenantsResponse>("/tenants", {
      params,
      signal,
    });
    return res.data;
  },

  async lookupTenant(params: LookupTenantParams): Promise<TenantLookupResult> {
    const res = await api.get<TenantLookupResult>("/tenants/lookup", {
      params,
    });
    return res.data;
  },

  async getTenant(userId: string, signal?: AbortSignal): Promise<Tenant> {
    const res = await api.get<Tenant>(`/tenants/${userId}`, { signal });
    return res.data;
  },

  async createTenant(payload: CreateTenantPayload): Promise<Tenant> {
    const res = await api.post<Tenant>("/tenants", payload);
    return res.data;
  },

  async updateTenantProfile(
    userId: string,
    payload: UpdateTenantProfilePayload,
  ): Promise<TenantProfile> {
    const res = await api.patch<TenantProfile>(
      `/tenants/${userId}/profile`,
      payload,
    );
    return res.data;
  },
};
