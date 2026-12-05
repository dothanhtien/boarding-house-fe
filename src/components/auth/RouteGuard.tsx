"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMe } from "@/features/auth/queries";
import { useAllowedNavItems } from "@/hooks/useAllowedNavItems";
import { useWorkspaceHomePath } from "@/hooks/useWorkspaceHomePath";
import { Unauthorized } from "@/components/auth/Unauthorized";
import { ROUTES } from "@/config/routeDefinition";
import { PageSkeleton } from "@/layout/AppShellSkeleton";

interface RouteGuardProps {
  children: React.ReactNode;
}

const ALWAYS_ALLOWED_PATHS: string[] = [ROUTES.profile];

export const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading } = useMe();
  const allowedNavItems = useAllowedNavItems();
  const homePath = useWorkspaceHomePath();

  const redirectHome =
    !!user && pathname === ROUTES.dashboard && homePath !== ROUTES.dashboard;

  useEffect(() => {
    if (redirectHome) router.replace(homePath);
  }, [redirectHome, homePath, router]);

  const isPathAllowed =
    allowedNavItems.some(
      (item) =>
        item.path &&
        (pathname === item.path || pathname.startsWith(`${item.path}/`)),
    ) ||
    ALWAYS_ALLOWED_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    );

  const isAllowed = !isLoading && !!user && isPathAllowed;

  if (isLoading || redirectHome) return <PageSkeleton />;
  if (!isAllowed) return <Unauthorized />;

  return <>{children}</>;
};
