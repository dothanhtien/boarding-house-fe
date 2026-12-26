import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { DepositReturnStatus } from "@/features/deposit-returns/constants";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<DepositReturnStatus, BadgeColor> = {
  [DepositReturnStatus.Pending]: "warning",
  [DepositReturnStatus.Completed]: "success",
  [DepositReturnStatus.Cancelled]: "light",
};

interface DepositReturnStatusBadgeProps {
  status: DepositReturnStatus;
}

export const DepositReturnStatusBadge: React.FC<
  DepositReturnStatusBadgeProps
> = ({ status }) => {
  const t = useTranslations("depositReturns");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`status.${status}`)}
    </Badge>
  );
};
