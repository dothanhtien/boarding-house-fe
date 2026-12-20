import { useQuery } from "@tanstack/react-query";
import { RoleSlugs } from "@/enums/roles";
import { rolesApi } from "./api";
import type { Role } from "./types";

export const roleKeys = {
  all: ["roles"] as const,
};

const PLATFORM_ROLE_SLUGS: string[] = [
  RoleSlugs.PlatformAdmin,
  RoleSlugs.PlatformStaff,
];

const selectActivePlatformRoles = (roles: Role[]) =>
  roles.filter(
    (role) => role.isActive && PLATFORM_ROLE_SLUGS.includes(role.slug),
  );

export function usePlatformRoles({ enabled = true } = {}) {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: ({ signal }) => rolesApi.getRoles(signal),
    select: selectActivePlatformRoles,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export const ASSIGNABLE_ORGANIZATION_ROLE_SLUGS: string[] = [
  RoleSlugs.OrganizationStaff,
];

const selectAssignableOrganizationRoles = (roles: Role[]) =>
  roles.filter(
    (role) =>
      role.isActive && ASSIGNABLE_ORGANIZATION_ROLE_SLUGS.includes(role.slug),
  );

export function useAssignableOrganizationRoles({ enabled = true } = {}) {
  return useQuery({
    queryKey: roleKeys.all,
    queryFn: ({ signal }) => rolesApi.getRoles(signal),
    select: selectAssignableOrganizationRoles,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}
