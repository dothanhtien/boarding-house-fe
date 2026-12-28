import { ListQueryParams, PagedResult } from "@/types";

export type UserRole = {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
};

export type UserOrganizationMembership = {
  organizationId: string;
  organizationName: string;
  roleId: string;
  roleSlug: string;
  roleName: string;
};

export type UserTenantOrganization = {
  organizationId: string;
  organizationName: string;
  hasActiveLease: boolean;
};

export type User = {
  id: string;
  email: string | null;
  emailVerifiedAt: string | null;
  awaitingEmailVerification: boolean;
  phone: string | null;
  fullName: string;
  lastLoginAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  platformRole: UserRole | null;
  organizations: UserOrganizationMembership[];
  tenantOrganizations: UserTenantOrganization[];
};

export type GetUsersParams = ListQueryParams;

export type GetUsersResponse = PagedResult<User>;

export type CreateUserPayload = {
  email?: string | null;
  fullName: string;
  phone?: string | null;
  password: string;
  passwordConfirmation: string;
  platformRoleId?: string | null;
};

export type UpdateUserPayload = Partial<
  Pick<User, "email" | "fullName" | "phone" | "isActive">
>;
