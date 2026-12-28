import { RoleSlugs } from "@/enums/roles";
import type { OrganizationMember } from "./types";

export const isOwnerMember = (member: Pick<OrganizationMember, "roleSlug">) =>
  member.roleSlug === RoleSlugs.OrganizationAdmin;

export type OrganizationPermissions = {
  canEdit: boolean;
  canEditSettings: boolean;
  canManageMembers: boolean;
  canSearchAllUsers: boolean;
};

export const getOrganizationPermissions = ({
  platformRoleSlug,
  organizationRoleSlug,
}: {
  platformRoleSlug: string | null;
  organizationRoleSlug: string | null;
}): OrganizationPermissions => {
  const isPlatformAdmin = platformRoleSlug === RoleSlugs.PlatformAdmin;
  const isOwner = organizationRoleSlug === RoleSlugs.OrganizationAdmin;

  return {
    canEdit: isPlatformAdmin || isOwner,
    canEditSettings: isPlatformAdmin || isOwner,
    canManageMembers: isPlatformAdmin || isOwner,
    canSearchAllUsers: isPlatformAdmin,
  };
};

export const canCreateOrDeleteOrganizations = (
  platformRoleSlug: string | null,
) => platformRoleSlug === RoleSlugs.PlatformAdmin;
