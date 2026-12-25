"use client";

import React from "react";
import { StatusTimeline } from "@/components/common/StatusTimeline";
import { useInvoiceStatusHistories } from "@/features/invoices/queries";
import { useActorName } from "@/hooks/useActorName";
import { InvoiceStatusBadge } from "./InvoiceStatusBadge";

interface InvoiceStatusTimelineProps {
  invoiceId: string;
}

export const InvoiceStatusTimeline: React.FC<InvoiceStatusTimelineProps> = ({
  invoiceId,
}) => {
  const actorName = useActorName();
  const {
    data: histories = [],
    isLoading,
    error,
  } = useInvoiceStatusHistories(invoiceId);

  return (
    <StatusTimeline
      entries={histories.map((history) => ({
        id: history.id,
        from: history.oldStatus && (
          <InvoiceStatusBadge status={history.oldStatus} />
        ),
        to: <InvoiceStatusBadge status={history.newStatus} />,
        actor: actorName(history.changedBy),
        at: history.changedAt,
        reason: history.reason,
      }))}
      isLoading={isLoading}
      error={error}
    />
  );
};
