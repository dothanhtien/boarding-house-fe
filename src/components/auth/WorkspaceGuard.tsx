"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AccountLoadError } from "@/components/auth/AccountLoadError";
import { FullPageMessage } from "@/components/auth/FullPageMessage";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import { useLogout } from "@/features/auth/mutations";
import { useMe } from "@/features/auth/queries";
import {
  type Workspace,
  canManage,
  getManageHomePath,
  resolveWorkspaceAccess,
} from "@/features/auth/workspace";
import { useTenancy } from "@/features/tenant-portal/queries";
import { useWorkspaceStore } from "@/store/workspaceStore";

const NoWorkspaceAccess: React.FC = () => {
  const t = useTranslations();
  const logoutMutation = useLogout();

  return (
    <FullPageMessage
      message={t("errorPages.noWorkspaceAccess")}
      action={
        <Button
          size="sm"
          variant="outline"
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
        >
          {logoutMutation.isPending
            ? t("common.actions.signingOut")
            : t("common.actions.signOut")}
        </Button>
      }
    />
  );
};

interface WorkspaceGuardProps {
  workspace: Workspace;
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export const WorkspaceGuard: React.FC<WorkspaceGuardProps> = ({
  workspace,
  children,
  fallback,
}) => {
  const router = useRouter();
  const { data: user } = useMe();
  const setLastWorkspace = useWorkspaceStore((s) => s.setLastWorkspace);
  const tenancyQuery = useTenancy({ enabled: !!user });

  const manage = !!user && canManage(user);
  const manageHomePath = user ? getManageHomePath(user) : ROUTES.dashboard;
  const access = resolveWorkspaceAccess({
    workspace,
    canManage: manage,
    manageHomePath,
    tenancy: tenancyQuery.data,
    isTenancyLoading: tenancyQuery.isLoading,
    isTenancyError: tenancyQuery.isError && !tenancyQuery.data,
  });

  const redirectTo = access.kind === "redirect" ? access.to : null;
  const isAllowed = access.kind === "allow";

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  useEffect(() => {
    if (isAllowed) setLastWorkspace(workspace);
  }, [isAllowed, workspace, setLastWorkspace]);

  switch (access.kind) {
    case "allow":
      return <>{children}</>;
    case "noAccess":
      return <NoWorkspaceAccess />;
    case "error":
      return (
        <AccountLoadError
          onRetry={() => tenancyQuery.refetch()}
          isRetrying={tenancyQuery.isFetching}
          onGoToDashboard={
            manage ? () => router.replace(manageHomePath) : undefined
          }
        />
      );
    default:
      return <>{fallback}</>;
  }
};
