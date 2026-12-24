import React from "react";
import Badge from "@/components/ui/badge/Badge";
import {
  DEPOSIT_RETURN_STATUS_LABELS,
  DepositReturnStatus,
} from "@/features/deposit-returns/constants";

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
> = ({ status }) => (
  <Badge size="sm" color={STATUS_COLORS[status]}>
    {DEPOSIT_RETURN_STATUS_LABELS[status]}
  </Badge>
);
