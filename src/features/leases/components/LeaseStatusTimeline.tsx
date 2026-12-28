"use client";

import React from "react";
import { StatusTimeline } from "@/components/common/StatusTimeline";
import { useLeaseStatusHistories } from "@/features/leases/queries";
import { useActorName } from "@/hooks/useActorName";
import { LeaseStatusBadge } from "./LeaseStatusBadge";

interface LeaseStatusTimelineProps {
  leaseId: string;
}

export const LeaseStatusTimeline: React.FC<LeaseStatusTimelineProps> = ({
  leaseId,
}) => {
  const actorName = useActorName();
  const {
    data: histories = [],
    isLoading,
    error,
  } = useLeaseStatusHistories(leaseId);

  return (
    <StatusTimeline
      entries={histories.map((history) => ({
        id: history.id,
        from: history.oldStatus && (
          <LeaseStatusBadge status={history.oldStatus} />
        ),
        to: <LeaseStatusBadge status={history.newStatus} />,
        actor: actorName(history.changedBy),
        at: history.changedAt,
        reason: history.reason,
      }))}
      isLoading={isLoading}
      error={error}
    />
  );
};
