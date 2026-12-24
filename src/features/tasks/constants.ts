export const TaskKind = {
  Manual: "manual",
  MissingUtilityReading: "missing-utility-reading",
  OverdueInvoice: "overdue-invoice",
  ExpiringLease: "expiring-lease",
} as const;

export type TaskKind = (typeof TaskKind)[keyof typeof TaskKind];

export const TaskSource = {
  System: "system",
  Manual: "manual",
} as const;

export type TaskSource = (typeof TaskSource)[keyof typeof TaskSource];

export const TaskStatus = {
  Open: "open",
  InProgress: "inProgress",
  Done: "done",
  Resolved: "resolved",
  Cancelled: "cancelled",
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const TaskPriority = {
  Low: "low",
  Normal: "normal",
  High: "high",
  Urgent: "urgent",
} as const;

export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TaskEntityType = {
  Room: "room",
  Invoice: "invoice",
  Lease: "lease",
} as const;

export type TaskEntityType =
  (typeof TaskEntityType)[keyof typeof TaskEntityType];

export const TASK_KIND_LABELS: Record<TaskKind, string> = {
  [TaskKind.Manual]: "Manual",
  [TaskKind.MissingUtilityReading]: "Meter reading",
  [TaskKind.OverdueInvoice]: "Overdue invoice",
  [TaskKind.ExpiringLease]: "Expiring lease",
};

export const TASK_KIND_OPTIONS = Object.values(TaskKind).map((value) => ({
  value,
  label: TASK_KIND_LABELS[value],
}));

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.Open]: "Open",
  [TaskStatus.InProgress]: "In progress",
  [TaskStatus.Done]: "Done",
  [TaskStatus.Resolved]: "Resolved",
  [TaskStatus.Cancelled]: "Cancelled",
};

export const TASK_STATUS_OPTIONS = Object.values(TaskStatus).map((value) => ({
  value,
  label: TASK_STATUS_LABELS[value],
}));

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.Low]: "Low",
  [TaskPriority.Normal]: "Normal",
  [TaskPriority.High]: "High",
  [TaskPriority.Urgent]: "Urgent",
};

// Most urgent first, as the priority sort on the BE
export const TASK_PRIORITY_OPTIONS = [
  TaskPriority.Urgent,
  TaskPriority.High,
  TaskPriority.Normal,
  TaskPriority.Low,
].map((value) => ({ value, label: TASK_PRIORITY_LABELS[value] }));

export const OPEN_TASK_STATUSES: TaskStatus[] = [
  TaskStatus.Open,
  TaskStatus.InProgress,
];

export const TASK_TITLE_MAX_LENGTH = 200;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;
export const TASK_CANCEL_REASON_MAX_LENGTH = 500;
