"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { TenantProfileFormModal } from "@/features/tenant-profiles/components/TenantProfileFormModal";
import { useUpdateMyTenantProfile } from "@/features/tenant-profiles/mutations";
import type { TenantProfile } from "@/features/tenant-profiles/types";

interface EditMyProfileModalProps {
  profile: TenantProfile | null;
  onClose: () => void;
}

export const EditMyProfileModal: React.FC<EditMyProfileModalProps> = ({
  profile,
  onClose,
}) => {
  const t = useTranslations("tenantProfiles");

  return (
    <TenantProfileFormModal
      profile={profile}
      description={t("tenantDescription")}
      mutation={useUpdateMyTenantProfile()}
      onClose={onClose}
    />
  );
};
