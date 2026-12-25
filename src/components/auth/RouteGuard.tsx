"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMe } from "@/features/auth/queries";
import { useAllowedNavItems } from "@/hooks/useAllowedNavItems";
import { useUserRole } from "@/hooks/useUserRole";
import { useWorkspaceHomePath } from "@/hooks/useWorkspaceHomePath";
import { getHiddenPaths, isPathAllowed } from "@/components/sidebar/navItems";
import { Unauthorized } from "@/components/auth/Unauthorized";
import { ROUTES } from "@/config/routeDefinition";
import { SkeletonPage } from "@/components/ui/skeleton";

interface RouteGuardProps {
  children: React.ReactNode;
}

const ALWAYS_ALLOWED_PATHS: string[] = [ROUTES.profile];

export const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading } = useMe();
  const allowedNavItems = useAllowedNavItems();
  const { currentOrgRoleSlug } = useUserRole();
  const homePath = useWorkspaceHomePath();

  const redirectHome =
    !!user && pathname === ROUTES.dashboard && homePath !== ROUTES.dashboard;

  useEffect(() => {
    if (redirectHome) router.replace(homePath);
  }, [redirectHome, homePath, router]);

  const isAllowed =
    !isLoading &&
    !!user &&
    isPathAllowed(pathname, allowedNavItems, [
      ...ALWAYS_ALLOWED_PATHS,
      ...getHiddenPaths(currentOrgRoleSlug),
    ]);

  if (isLoading || redirectHome) return <SkeletonPage />;
  if (!isAllowed) return <Unauthorized />;

  return <>{children}</>;
};
