"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { TenantProfileFormModal } from "@/features/tenant-profiles/components/TenantProfileFormModal";
import { useUpdateTenantProfile } from "@/features/tenants/mutations";
import type { Tenant } from "@/features/tenants/types";

interface EditTenantProfileModalProps {
  tenant: Tenant;
  onClose: () => void;
}

export const EditTenantProfileModal: React.FC<EditTenantProfileModalProps> = ({
  tenant,
  onClose,
}) => {
  const t = useTranslations("tenantProfiles");

  return (
    <TenantProfileFormModal
      profile={tenant.profile}
      description={t("staffDescription", { name: tenant.fullName })}
      mutation={useUpdateTenantProfile(tenant.id)}
      onClose={onClose}
    />
  );
};
