import React from "react";
import Badge from "@/components/ui/badge/Badge";
import type { AuthUser } from "@/features/auth/types";
import { InfoItem } from "@/features/tenant-portal/components/ui/InfoItem";
import { AccountVariant } from "../constants";
import { AccountSection } from "./AccountSection";

interface AccessCardProps {
  user: Pick<AuthUser, "platformRole" | "organizations">;
}

export const AccessCard: React.FC<AccessCardProps> = ({ user }) => {
  if (!user.platformRole && user.organizations.length === 0) return null;

  return (
    <AccountSection variant={AccountVariant.Manage} title="Access">
      <dl className="flex flex-col gap-4">
        {user.platformRole && (
          <InfoItem label="Platform role">{user.platformRole.name}</InfoItem>
        )}
        {user.organizations.length > 0 && (
          <InfoItem label="Organizations">
            <ul className="mt-1 flex flex-col gap-2">
              {user.organizations.map((membership) => (
                <li
                  key={membership.organizationId}
                  className="flex flex-wrap items-center gap-2"
                >
                  {membership.organizationName}
                  <Badge size="sm" color="light">
                    {membership.roleName}
                  </Badge>
                </li>
              ))}
            </ul>
          </InfoItem>
        )}
      </dl>
    </AccountSection>
  );
};
