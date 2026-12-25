import type { ListQueryParams, PagedResult } from "@/types";
import type { TaskPriority, TaskSource, TaskStatus } from "./constants";

export type TaskAssignee = {
  id: string;
  fullName: string;
};

export type Task = {
  id: string;
  organizationId: string;
  kind: string;
  source: TaskSource;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  isOverdue: boolean;
  snoozedUntil: string | null;
  propertyId: string | null;
  propertyName: string | null;
  roomId: string | null;
  roomNumber: string | null;
  assignee: TaskAssignee | null;
  entityType: string | null;
  entityId: string | null;
  metadata: Record<string, string>;
  createdAt: string;
  closedAt: string | null;
};

export type TaskStatusHistory = {
  oldStatus: TaskStatus | null;
  newStatus: TaskStatus;
  reason: string | null;
  changedBy: string | null;
  changedByName: string | null;
  changedAt: string;
};

export type TaskDetail = Task & {
  statusHistories: TaskStatusHistory[];
};

export type GetTasksParams = Omit<ListQueryParams, "isActive"> & {
  propertyId?: string;
  kind?: string;
  status?: TaskStatus;
  assigneeId?: string;
  assignedToMe?: boolean;
  includeSnoozed?: boolean;
};

export type GetTasksResponse = PagedResult<Task>;

export type GetTaskSummaryParams = {
  propertyId?: string;
};

export type TaskSummary = {
  open: number;
  overdue: number;
  dueToday: number;
  assignedToMe: number;
  byKind: Record<string, number>;
};

export type CreateTaskPayload = {
  propertyId?: string;
  roomId?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
  assigneeId?: string;
};

export type UpdateTaskPayload = Partial<{
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: TaskPriority;
  assigneeId: string | null;
  snoozedUntil: string | null;
}>;

export type CancelTaskPayload = {
  reason: string;
};
