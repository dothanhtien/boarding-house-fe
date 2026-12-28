import React from "react";
import { useTranslations } from "next-intl";
import { StatusTimeline } from "@/components/common/StatusTimeline";
import type { TaskStatusHistory } from "@/features/tasks/types";
import { TaskStatusBadge } from "./TaskBadges";

interface TaskStatusTimelineProps {
  histories: TaskStatusHistory[];
}

export const TaskStatusTimeline: React.FC<TaskStatusTimelineProps> = ({
  histories,
}) => {
  const t = useTranslations();

  return (
    <StatusTimeline
      entries={histories.map((history) => ({
        id: `${history.changedAt}-${history.newStatus}`,
        from: history.oldStatus && (
          <TaskStatusBadge status={history.oldStatus} />
        ),
        to: <TaskStatusBadge status={history.newStatus} />,
        actor:
          history.changedBy === null
            ? t("common.actor.system")
            : (history.changedByName ?? t("tasks.unknownUser")),
        at: history.changedAt,
        reason: history.reason,
      }))}
    />
  );
};
