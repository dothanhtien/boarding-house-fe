import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { TenantStayStatus } from "@/features/tenants/constants";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<TenantStayStatus, BadgeColor> = {
  [TenantStayStatus.Current]: "success",
  [TenantStayStatus.Upcoming]: "info",
  [TenantStayStatus.Past]: "light",
};

interface TenantStayStatusBadgeProps {
  status: TenantStayStatus;
}

export const TenantStayStatusBadge: React.FC<TenantStayStatusBadgeProps> = ({
  status,
}) => {
  const t = useTranslations("tenants");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`stayStatus.${status}`)}
    </Badge>
  );
};
