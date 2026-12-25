"use client";

import React, { useState } from "react";
import Button from "@/components/ui/button/Button";
import { SkeletonInfoGrid } from "@/components/ui/skeleton";
import { TenantProfileDetails } from "@/features/tenant-profiles/components/TenantProfileDetails";
import { useMyTenantProfile } from "@/features/tenant-profiles/queries";
import { EditMyProfileModal } from "./EditMyProfileModal";
import { PortalMessage } from "./ui/PortalMessage";
import { PortalSection } from "./ui/PortalSection";

export const ProfilePersonalInfoSection: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const { data: profile, isLoading, error } = useMyTenantProfile();

  const renderBody = () => {
    if (isLoading) {
      return (
        <SkeletonInfoGrid
          count={6}
          className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3"
        />
      );
    }
    if (error)
      return <PortalMessage tone="error">{error.message}</PortalMessage>;
    if (!profile) {
      return (
        <PortalMessage>
          You haven&apos;t added your personal information yet. Your landlord
          needs it for your residence registration.
        </PortalMessage>
      );
    }
    return <TenantProfileDetails profile={profile} />;
  };

  return (
    <PortalSection
      title="Personal information"
      action={
        !isLoading &&
        !error && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditing(true)}
          >
            {profile ? "Edit" : "Add"}
          </Button>
        )
      }
    >
      {renderBody()}
      {isEditing && (
        <EditMyProfileModal
          profile={profile ?? null}
          onClose={() => setIsEditing(false)}
        />
      )}
    </PortalSection>
  );
};
