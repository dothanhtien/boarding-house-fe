"use client";

import { usePathname } from "next/navigation";
import { useUserRole } from "@/hooks/useUserRole";
import {
  ROLE_NAV_ITEMS,
  TENANT_PORTAL_NAV_ITEMS,
  dashboardNavItem,
  getOrgRoleNavItems,
  type NavItem,
} from "@/components/sidebar/navItems";
import { isTenantPortalPath } from "@/features/auth/workspace";

export const useAllowedNavItems = (): NavItem[] => {
  const pathname = usePathname();
  const { platformRoleSlug, currentOrgRoleSlug, selectedOrganizationId } =
    useUserRole();

  if (isTenantPortalPath(pathname)) return TENANT_PORTAL_NAV_ITEMS;

  const platformNavItems = platformRoleSlug
    ? (ROLE_NAV_ITEMS[platformRoleSlug] ?? [])
    : [];
  const orgNavItems = getOrgRoleNavItems(
    currentOrgRoleSlug,
    selectedOrganizationId,
  );

  return [...platformNavItems, ...orgNavItems]
    .filter(
      (item, index, all) =>
        all.findIndex((i) => i.path === item.path) === index,
    )
    .sort(
      (a, b) =>
        Number(b.path === dashboardNavItem.path) -
        Number(a.path === dashboardNavItem.path),
    );
};
