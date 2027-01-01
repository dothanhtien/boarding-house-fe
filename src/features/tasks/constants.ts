export const TaskKind = {
  Manual: "manual",
  MissingUtilityReading: "missing-utility-reading",
  OverdueInvoice: "overdue-invoice",
  ExpiringLease: "expiring-lease",
  UnactivatedLease: "unactivated-lease",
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

// Most urgent first, as the priority sort on the BE
export const TASK_PRIORITIES: TaskPriority[] = [
  TaskPriority.Urgent,
  TaskPriority.High,
  TaskPriority.Normal,
  TaskPriority.Low,
];

export const OPEN_TASK_STATUSES: TaskStatus[] = [
  TaskStatus.Open,
  TaskStatus.InProgress,
];

export const TASK_TITLE_MAX_LENGTH = 200;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;
export const TASK_CANCEL_REASON_MAX_LENGTH = 500;
