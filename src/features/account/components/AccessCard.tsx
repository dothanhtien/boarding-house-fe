import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import type { AuthUser } from "@/features/auth/types";
import { InfoItem } from "@/features/tenant-portal/components/ui/InfoItem";
import { AccountVariant } from "../constants";
import { AccountSection } from "./AccountSection";

interface AccessCardProps {
  user: Pick<AuthUser, "platformRole" | "organizations">;
}

export const AccessCard: React.FC<AccessCardProps> = ({ user }) => {
  const t = useTranslations("account.access");

  if (!user.platformRole && user.organizations.length === 0) return null;

  return (
    <AccountSection variant={AccountVariant.Manage} title={t("title")}>
      <dl className="flex flex-col gap-4">
        {user.platformRole && (
          <InfoItem label={t("platformRole")}>
            {user.platformRole.name}
          </InfoItem>
        )}
        {user.organizations.length > 0 && (
          <InfoItem label={t("organizations")}>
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
