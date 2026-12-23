import React from "react";
import { Card } from "@/components/ui/card";
import { PortalSection } from "@/features/tenant-portal/components/ui/PortalSection";
import { AccountVariant } from "../constants";

interface AccountSectionProps {
  variant: AccountVariant;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  variant,
  title,
  action,
  children,
}) => {
  if (variant === AccountVariant.Tenant) {
    return (
      <PortalSection title={title} action={action}>
        {children}
      </PortalSection>
    );
  }

  return (
    <Card as="section">
      <div className="mb-5 flex items-center justify-between gap-3 lg:mb-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title}
        </h4>
        {action}
      </div>
      {children}
    </Card>
  );
};
