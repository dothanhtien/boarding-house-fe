import React from "react";
import Badge from "@/components/ui/badge/Badge";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TaskPriority,
  TaskStatus,
} from "@/features/tasks/constants";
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
}) => (
  <Badge size="sm" color={STATUS_COLORS[status]}>
    {TASK_STATUS_LABELS[status]}
  </Badge>
);

export const TaskPriorityBadge: React.FC<{ priority: TaskPriority }> = ({
  priority,
}) => (
  <Badge size="sm" color={PRIORITY_COLORS[priority]}>
    {TASK_PRIORITY_LABELS[priority]}
  </Badge>
);

export const TaskKindBadge: React.FC<{ kind: string }> = ({ kind }) => (
  <Badge size="sm" color="dark" variant="light">
    {getTaskKindLabel(kind)}
  </Badge>
);
