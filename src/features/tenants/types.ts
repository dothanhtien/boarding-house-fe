import type { LeaseStatus } from "@/features/leases/constants";
import type { TenantProfile } from "@/features/tenant-profiles/types";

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
