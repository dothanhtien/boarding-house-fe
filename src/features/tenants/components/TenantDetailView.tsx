"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { BackLink } from "@/components/ui/back-link/BackLink";
import { ROUTES } from "@/config/routeDefinition";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Card } from "@/components/ui/card";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { HttpStatus } from "@/enums/httpStatus";
import { TenantProfileDetails } from "@/features/tenant-profiles/components/TenantProfileDetails";
import { useTenant } from "@/features/tenants/queries";
import { useOrganizationStore } from "@/store/organizationStore";
import { EditTenantProfileModal } from "./EditTenantProfileModal";
import { TenantLeasesCard } from "./TenantLeasesCard";

interface TenantDetailViewProps {
  userId: string;
}

const TenantDetail: React.FC<TenantDetailViewProps> = ({ userId }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [isEditing, setIsEditing] = useState(false);
  const { data, isLoading, error } = useTenant(userId);
  const isRefused =
    error?.status === HttpStatus.Forbidden ||
    error?.status === HttpStatus.NotFound;
  const tenant = isRefused ? undefined : data;

  return (
    <div>
      <PageTitle title={t("tenants.tenant")} />

      <BackLink fallbackHref={ROUTES.tenants()} />

      {isLoading && <SkeletonDetailPage infoCount={10} actions={0} />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {tenant && (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <h4 className="text-lg font-semibold break-words text-gray-800 dark:text-white/90">
                {tenant.fullName}
              </h4>
              {!tenant.isActive && (
                <Badge size="sm" color="error">
                  {t("common.inactive")}
                </Badge>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
              {tenant.phone && (
                <a href={`tel:${tenant.phone}`} className="hover:underline">
                  {tenant.phone}
                </a>
              )}
              {tenant.email && (
                <span className="break-all">
                  <a
                    href={`mailto:${tenant.email}`}
                    className="hover:underline"
                  >
                    {tenant.email}
                  </a>
                  {!tenant.emailVerified && ` ${t("tenants.unconfirmed")}`}
                </span>
              )}
            </div>
          </Card>

          <Card>
            <div className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {t("tenants.personalInformation")}
              </h4>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsEditing(true)}
              >
                {tenant.profile
                  ? t("common.actions.edit")
                  : t("tenants.addInformation")}
              </Button>
            </div>
            {tenant.profile ? (
              <TenantProfileDetails profile={tenant.profile} />
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("tenants.noProfileInformation")}
              </p>
            )}
          </Card>

          <TenantLeasesCard leases={tenant.leases} />
        </div>
      )}

      {tenant && isEditing && (
        <EditTenantProfileModal
          tenant={tenant}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
};

export const TenantDetailView: React.FC<TenantDetailViewProps> = (props) => {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);

  return <TenantDetail key={organizationId} {...props} />;
};
