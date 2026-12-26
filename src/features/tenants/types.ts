import type { LeaseStatus } from "@/features/leases/constants";
import type { TenantProfile } from "@/features/tenant-profiles/types";
import type { ListQueryParams, PagedResult } from "@/types";
import type { TenantStayStatus } from "./constants";

export type LookupTenantParams = { phone: string } | { email: string };

export type TenantLookupResult = {
  id: string;
  fullName: string;
  maskedPhone: string | null;
  maskedEmail: string | null;
  emailVerified: boolean;
  hasTenantProfile: boolean;
  isActive: boolean;
};

export type CreateTenantPayload = {
  organizationId?: string;
  fullName: string;
  phone: string | null;
  email?: string | null;
  password: string;
  passwordConfirmation: string;
};

export type TenantLease = {
  leaseId: string;
  leaseCode: string;
  organizationId: string;
  roomId: string;
  roomNumber: string;
  status: LeaseStatus;
  startDate: string;
  endDate: string | null;
};

export type TenantStay = {
  /** Identifies the stay: one lease can hold two stays of the same tenant. */
  leaseTenantId: string;
  leaseId: string;
  leaseCode: string;
  leaseStatus: LeaseStatus;
  organizationId: string;
  propertyId: string;
  propertyName: string;
  roomId: string;
  roomNumber: string;
  isRepresentative: boolean;
  joinedDate: string;
  leftDate: string | null;
};

export type TenantListItem = {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  status: TenantStayStatus;
  stays: TenantStay[];
};

export type GetTenantsParams = Omit<ListQueryParams, "isActive"> & {
  propertyId?: string;
  status?: TenantStayStatus;
};

export type GetTenantsResponse = PagedResult<TenantListItem>;

export type Tenant = {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  profile: TenantProfile | null;
  leases: TenantLease[];
};
