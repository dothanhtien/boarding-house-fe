import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { LeaseStatus } from "@/features/leases/constants";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<LeaseStatus, BadgeColor> = {
  [LeaseStatus.Draft]: "light",
  [LeaseStatus.Active]: "success",
  [LeaseStatus.Expired]: "warning",
  [LeaseStatus.Terminated]: "error",
};

interface LeaseStatusBadgeProps {
  status: LeaseStatus;
}

export const LeaseStatusBadge: React.FC<LeaseStatusBadgeProps> = ({
  status,
}) => {
  const t = useTranslations("leases");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`status.${status}`)}
    </Badge>
  );
};
