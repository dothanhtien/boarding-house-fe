import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { PaymentStatus } from "@/features/payments/constants";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<PaymentStatus, BadgeColor> = {
  [PaymentStatus.Pending]: "warning",
  [PaymentStatus.Confirmed]: "success",
  [PaymentStatus.Voided]: "light",
};

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export const PaymentStatusBadge: React.FC<PaymentStatusBadgeProps> = ({
  status,
}) => {
  const t = useTranslations("payments");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`status.${status}`)}
    </Badge>
  );
};
