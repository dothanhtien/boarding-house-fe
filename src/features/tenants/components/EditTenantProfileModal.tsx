"use client";

import React from "react";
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
}) => (
  <TenantProfileFormModal
    profile={tenant.profile}
    description={`${tenant.fullName} can also see and edit this in their tenant portal.`}
    mutation={useUpdateTenantProfile(tenant.id)}
    onClose={onClose}
  />
);
