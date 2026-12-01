"use client";

import { usePathname } from "next/navigation";
import { ROUTES } from "@/config/routeDefinition";
import { useMe } from "@/features/auth/queries";
import {
  Workspace,
  getWorkspaceFromPath,
  getWorkspaceHomePath,
} from "@/features/auth/workspace";

export const useWorkspaceHomePath = (): string => {
  const workspace = getWorkspaceFromPath(usePathname());
  const { data: user } = useMe();

  if (!user) {
    return workspace === Workspace.Portal
      ? ROUTES.tenantPortal
      : ROUTES.dashboard;
  }
  return getWorkspaceHomePath(workspace, user);
};
