"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import {
  SkeletonCard,
  SkeletonInfoGrid,
  SkeletonList,
  SkeletonSummary,
} from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useOrganization } from "@/features/organizations/queries";
import { OrganizationInfoCard } from "@/features/organizations/components/OrganizationInfoCard";
import { OrganizationMembersCard } from "@/features/organizations/components/OrganizationMembersCard";
import { OrganizationSettingsCard } from "@/features/organizations/components/OrganizationSettingsCard";
import { OrganizationPaymentGatewaysCard } from "@/features/payment-gateways/components/OrganizationPaymentGatewaysCard";
import { RoleSlugs } from "@/enums/roles";
import { useUserRole } from "@/hooks/useUserRole";
import { getOrganizationPermissions } from "@/features/organizations/utils";
import { ChevronLeftIcon } from "@/icons";

const PLATFORM_ROLE_SLUGS: string[] = [
  RoleSlugs.PlatformAdmin,
  RoleSlugs.PlatformStaff,
];

interface OrganizationEditViewProps {
  organizationId: string;
}

export const OrganizationEditView: React.FC<OrganizationEditViewProps> = ({
  organizationId,
}) => {
  const t = useTranslations("organizations");
  const localizeApiError = useLocalizeApiError();
  const {
    data: organization,
    isLoading,
    error,
  } = useOrganization(organizationId);
  const { platformRoleSlug, organizations } = useUserRole();
  const permissions = getOrganizationPermissions({
    platformRoleSlug,
    organizationRoleSlug:
      organizations.find((o) => o.organizationId === organizationId)
        ?.roleSlug ?? null,
  });
  const canViewOrganizationList =
    platformRoleSlug && PLATFORM_ROLE_SLUGS.includes(platformRoleSlug);

  return (
    <div>
      <PageTitle title={organization?.name ?? t("single")} />

      {canViewOrganizationList && (
        <Link
          href={ROUTES.organizations}
          className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="h-5 w-5" />
          {t("backToList")}
        </Link>
      )}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      <div className="space-y-6">
        {isLoading && (
          <SkeletonCard showTitle={false}>
            <SkeletonSummary actions={1} showAmount={false} announce={false} />
            <SkeletonInfoGrid
              count={3}
              className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
              announce={false}
            />
          </SkeletonCard>
        )}

        {organization && (
          <OrganizationInfoCard
            organization={organization}
            canEdit={permissions.canEdit}
            canSearchAllUsers={permissions.canSearchAllUsers}
          />
        )}

        <OrganizationSettingsCard
          organizationId={organizationId}
          canEdit={permissions.canEditSettings}
        />

        <OrganizationPaymentGatewaysCard
          organizationId={organizationId}
          canEdit={permissions.canEditSettings}
        />

        {isLoading && (
          <SkeletonCard announce={false}>
            <SkeletonList rows={3} variant="divided" announce={false} />
          </SkeletonCard>
        )}

        {organization && (
          <OrganizationMembersCard
            organization={organization}
            canManage={permissions.canManageMembers}
            canSearchAllUsers={permissions.canSearchAllUsers}
          />
        )}
      </div>
    </div>
  );
};
