"use client";

import React from "react";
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
}) => (
  <TenantProfileFormModal
    profile={profile}
    description="Your landlord uses this for your residence registration."
    mutation={useUpdateMyTenantProfile()}
    onClose={onClose}
  />
);
