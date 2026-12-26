import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { InvoiceStatus } from "@/features/invoices/constants";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<InvoiceStatus, BadgeColor> = {
  [InvoiceStatus.Pending]: "light",
  [InvoiceStatus.Partial]: "info",
  [InvoiceStatus.Paid]: "success",
  [InvoiceStatus.Overdue]: "error",
  [InvoiceStatus.Cancelled]: "dark",
};

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
}

export const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({
  status,
}) => {
  const t = useTranslations("invoices");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`status.${status}`)}
    </Badge>
  );
};
