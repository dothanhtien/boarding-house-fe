import React from "react";
import { useTranslations } from "next-intl";
import Badge from "@/components/ui/badge/Badge";
import { TaskPriority, TaskStatus } from "@/features/tasks/constants";
import { getTaskKindLabel } from "@/features/tasks/utils";

type BadgeColor = React.ComponentProps<typeof Badge>["color"];

const STATUS_COLORS: Record<TaskStatus, BadgeColor> = {
  [TaskStatus.Open]: "info",
  [TaskStatus.InProgress]: "primary",
  [TaskStatus.Done]: "success",
  [TaskStatus.Resolved]: "success",
  [TaskStatus.Cancelled]: "light",
};

const PRIORITY_COLORS: Record<TaskPriority, BadgeColor> = {
  [TaskPriority.Urgent]: "error",
  [TaskPriority.High]: "warning",
  [TaskPriority.Normal]: "light",
  [TaskPriority.Low]: "light",
};

export const TaskStatusBadge: React.FC<{ status: TaskStatus }> = ({
  status,
}) => {
  const t = useTranslations("tasks");

  return (
    <Badge size="sm" color={STATUS_COLORS[status]}>
      {t(`status.${status}`)}
    </Badge>
  );
};

export const TaskPriorityBadge: React.FC<{ priority: TaskPriority }> = ({
  priority,
}) => {
  const t = useTranslations("tasks");

  return (
    <Badge size="sm" color={PRIORITY_COLORS[priority]}>
      {t(`priority.${priority}`)}
    </Badge>
  );
};

export const TaskKindBadge: React.FC<{ kind: string }> = ({ kind }) => {
  const t = useTranslations();

  return (
    <Badge size="sm" color="dark" variant="light">
      {getTaskKindLabel(kind, t)}
    </Badge>
  );
};
