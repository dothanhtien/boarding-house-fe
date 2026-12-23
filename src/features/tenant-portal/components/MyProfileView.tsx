"use client";

import React from "react";
import { AccountCard } from "@/features/account/components/AccountCard";
import { ChangePasswordCard } from "@/features/account/components/ChangePasswordCard";
import { AccountVariant } from "@/features/account/constants";
import { useMe } from "@/features/auth/queries";
import { PortalPageHeader } from "./ui/PortalPageHeader";
import { ProfilePersonalInfoSection } from "./ProfilePersonalInfoSection";

export const MyProfileView: React.FC = () => {
  const { data: user } = useMe();

  return (
    <div>
      <PortalPageHeader title="Profile" />

      <div className="space-y-4 md:space-y-6">
        {user && <AccountCard user={user} variant={AccountVariant.Tenant} />}
        <ProfilePersonalInfoSection />
        <ChangePasswordCard variant={AccountVariant.Tenant} />
      </div>
    </div>
  );
};
