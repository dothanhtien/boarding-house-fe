import type { ComponentType, SVGProps } from "react";
import {
  BoltIcon,
  BuildingsIcon,
  ClipboardCheckIcon,
  DocsIcon,
  DoorIcon,
  GridIcon,
  HandCoinsIcon,
  HomeIcon,
  ReceiptIcon,
  UserIcon,
  WalletIcon,
} from "@/icons";
import { ROUTES } from "@/config/routeDefinition";
import { RoleSlugs } from "@/enums/roles";
import type { Messages } from "@/messages/en";

export type NavLabelKey = keyof Messages["navigation"]["items"];

export type NavItem = {
  labelKey: NavLabelKey;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  path?: string;
  subItems?: {
    labelKey: NavLabelKey;
    path: string;
    pro?: boolean;
    new?: boolean;
  }[];
};

export const dashboardNavItem: NavItem = {
  icon: GridIcon,
  labelKey: "dashboard",
  path: ROUTES.dashboard,
};

export const organizationsNavItem: NavItem = {
  icon: BuildingsIcon,
  labelKey: "organizations",
  path: ROUTES.organizations,
};

export const usersNavItem: NavItem = {
  icon: UserIcon,
  labelKey: "users",
  path: ROUTES.users,
};

export const propertiesNavItem: NavItem = {
  icon: HomeIcon,
  labelKey: "properties",
  path: ROUTES.properties,
};

export const roomsNavItem: NavItem = {
  icon: DoorIcon,
  labelKey: "rooms",
  path: ROUTES.rooms(),
};

export const leasesNavItem: NavItem = {
  icon: DocsIcon,
  labelKey: "leases",
  path: ROUTES.leases(),
};

export const utilityReadingsNavItem: NavItem = {
  icon: BoltIcon,
  labelKey: "utilityReadings",
  path: ROUTES.utilityReadings(),
};

export const invoicesNavItem: NavItem = {
  icon: ReceiptIcon,
  labelKey: "invoices",
  path: ROUTES.invoices(),
};

export const tasksNavItem: NavItem = {
  icon: ClipboardCheckIcon,
  labelKey: "tasks",
  path: ROUTES.tasks,
};

export const paymentsNavItem: NavItem = {
  icon: WalletIcon,
  labelKey: "payments",
  path: ROUTES.payments(),
};

export const depositReturnsNavItem: NavItem = {
  icon: HandCoinsIcon,
  labelKey: "depositReturns",
  path: ROUTES.depositReturns(),
};

export const organizationDetailNavItem = (organizationId: string): NavItem => {
  return {
    icon: BuildingsIcon,
    labelKey: "organization",
    path: ROUTES.organizationDetail(organizationId),
  };
};

const ORG_SCOPED_ROLE_SLUGS: string[] = [
  RoleSlugs.OrganizationAdmin,
  RoleSlugs.OrganizationStaff,
];

export const ROLE_NAV_ITEMS: Record<string, NavItem[]> = {
  [RoleSlugs.PlatformAdmin]: [organizationsNavItem, usersNavItem],
  [RoleSlugs.PlatformStaff]: [organizationsNavItem, usersNavItem],
  [RoleSlugs.OrganizationAdmin]: [
    dashboardNavItem,
    tasksNavItem,
    organizationsNavItem,
    propertiesNavItem,
    roomsNavItem,
    leasesNavItem,
    utilityReadingsNavItem,
    invoicesNavItem,
    paymentsNavItem,
    depositReturnsNavItem,
  ],
  [RoleSlugs.OrganizationStaff]: [
    dashboardNavItem,
    tasksNavItem,
    organizationsNavItem,
    propertiesNavItem,
    roomsNavItem,
    leasesNavItem,
    utilityReadingsNavItem,
    invoicesNavItem,
    paymentsNavItem,
    depositReturnsNavItem,
  ],
};

const HIDDEN_PATHS_BY_ROLE: Record<string, string[]> = {
  [RoleSlugs.OrganizationAdmin]: [ROUTES.tenants],
  [RoleSlugs.OrganizationStaff]: [ROUTES.tenants],
};

export const getHiddenPaths = (roleSlug: string | null): string[] =>
  roleSlug ? (HIDDEN_PATHS_BY_ROLE[roleSlug] ?? []) : [];

export const isPathAllowed = (
  pathname: string,
  navItems: Pick<NavItem, "path">[],
  extraPaths: string[],
) =>
  [...navItems.map((item) => item.path), ...extraPaths].some(
    (path) => !!path && (pathname === path || pathname.startsWith(`${path}/`)),
  );

export const getOrgRoleNavItems = (
  orgRoleSlug: string | null,
  selectedOrganizationId: string | null,
): NavItem[] => {
  if (!orgRoleSlug) return [];
  const items = ROLE_NAV_ITEMS[orgRoleSlug] ?? [];
  if (!ORG_SCOPED_ROLE_SLUGS.includes(orgRoleSlug) || !selectedOrganizationId) {
    return items;
  }

  return items.map((item) =>
    item.path === ROUTES.organizations
      ? organizationDetailNavItem(selectedOrganizationId)
      : item,
  );
};

export const TENANT_PORTAL_NAV_ITEMS: NavItem[] = [
  { icon: GridIcon, labelKey: "overview", path: ROUTES.tenantPortal },
  { icon: DocsIcon, labelKey: "myLeases", path: ROUTES.tenantPortalLeases },
  {
    icon: ReceiptIcon,
    labelKey: "myInvoices",
    path: ROUTES.tenantPortalInvoices(),
  },
  {
    icon: WalletIcon,
    labelKey: "myPayments",
    path: ROUTES.tenantPortalPayments,
  },
];

export const WORKSPACE_HOME_PATHS: string[] = [
  ROUTES.dashboard,
  ROUTES.tenantPortal,
];
