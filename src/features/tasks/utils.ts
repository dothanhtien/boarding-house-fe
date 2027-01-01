import dayjs from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import { ROUTES } from "@/config/routeDefinition";
import { formatCurrency } from "@/utils/currency";
import { DateFormat, DateStyle, type FormatDate } from "@/utils/date";
import { formatMonth, fromBillingMonth } from "@/utils/month";
import {
  OPEN_TASK_STATUSES,
  TaskEntityType,
  TaskKind,
  TaskSource,
  TaskStatus,
} from "./constants";
import type { TaskFormValues } from "./schemas";
import type {
  CreateTaskPayload,
  Task,
  TaskDetail,
  UpdateTaskPayload,
} from "./types";

export const isKnownTaskKind = (kind: string): kind is TaskKind =>
  Object.values<string>(TaskKind).includes(kind);

export const getTaskKindLabel = (kind: string, t: AppTranslator) =>
  isKnownTaskKind(kind) ? t(`tasks.kind.${kind}`) : kind;

const isTaskStatus = (value: unknown): value is TaskStatus =>
  Object.values<unknown>(TaskStatus).includes(value);

export const parseTaskListQuery = (query: URLSearchParams) => {
  const kind = query.get("kind");
  const status = query.get("status");
  return {
    propertyId: query.get("propertyId") ?? "",
    kind: kind && isKnownTaskKind(kind) ? kind : "",
    status: isTaskStatus(status) ? status : "",
    assignedToMe: query.get("assignedToMe") === "1",
    includeSnoozed: query.get("includeSnoozed") === "1",
  } as const;
};

export const isTaskOpen = (task: Pick<Task, "status">) =>
  OPEN_TASK_STATUSES.includes(task.status);

export const isSystemTask = (task: Pick<Task, "source">) =>
  task.source === TaskSource.System;

export const canStartTask = (task: Pick<Task, "status">) =>
  task.status === TaskStatus.Open;

// System tasks close by themselves once the work is done
export const canCloseTask = (task: Pick<Task, "status" | "source">) =>
  isTaskOpen(task) && !isSystemTask(task);

export const isTaskSnoozed = (
  task: Pick<Task, "snoozedUntil">,
  today: string,
) => !!task.snoozedUntil && task.snoozedUntil > today;

export const isTaskDueToday = (
  task: Pick<Task, "dueDate" | "status">,
  today: string,
) => isTaskOpen(task) && task.dueDate === today;

const formatAmount = (value: string | undefined) => {
  const amount = Number(value);
  return value && Number.isFinite(amount) ? formatCurrency(amount) : "—";
};

export function describeTask(
  task: Pick<Task, "kind" | "title" | "metadata">,
  t: AppTranslator,
  formatDate: FormatDate,
): {
  title: string;
  detail: string | null;
} {
  const { metadata } = task;

  switch (task.kind) {
    case TaskKind.MissingUtilityReading: {
      const month = metadata.readingMonth
        ? formatMonth(metadata.readingMonth)
        : null;
      return {
        title: month
          ? t("tasks.describe.readingsFor", { month })
          : t("tasks.describe.readings"),
        detail: [
          metadata.services &&
            t("tasks.describe.missing", { services: metadata.services }),
          metadata.leaseCode &&
            t("tasks.describe.lease", { code: metadata.leaseCode }),
        ]
          .filter(Boolean)
          .join(" · "),
      };
    }
    case TaskKind.OverdueInvoice:
      return {
        title: metadata.invoiceNumber
          ? t("tasks.describe.overdueInvoice", {
              number: metadata.invoiceNumber,
            })
          : t("tasks.describe.overdueInvoiceShort"),
        detail: t("tasks.describe.outstanding", {
          amount: formatAmount(metadata.outstandingAmount),
        }),
      };
    case TaskKind.ExpiringLease:
      return {
        title: metadata.leaseCode
          ? t("tasks.describe.expiringLease", { code: metadata.leaseCode })
          : t("tasks.describe.expiringLeaseShort"),
        detail: t("tasks.describe.endsOn", {
          date: formatDate(metadata.endDate, DateStyle.Date),
        }),
      };
    case TaskKind.UnactivatedLease:
      return {
        title: metadata.leaseCode
          ? t("tasks.describe.unactivatedLease", { code: metadata.leaseCode })
          : t("tasks.describe.unactivatedLeaseShort"),
        detail: t("tasks.describe.startsOn", {
          date: formatDate(metadata.startDate, DateStyle.Date),
        }),
      };
    default:
      return { title: task.title, detail: null };
  }
}

export function getTaskSourceLink(
  task: Pick<
    Task,
    "kind" | "entityType" | "entityId" | "propertyId" | "metadata"
  >,
  t: AppTranslator,
): { href: string; label: string } | null {
  if (task.kind === TaskKind.MissingUtilityReading && task.propertyId) {
    return {
      href: ROUTES.utilityReadings({
        propertyId: task.propertyId,
        month: task.metadata.readingMonth
          ? fromBillingMonth(task.metadata.readingMonth)
          : undefined,
      }),
      label: t("tasks.source.readings"),
    };
  }

  if (!task.entityId) return null;

  switch (task.entityType) {
    case TaskEntityType.Invoice:
      return {
        href: ROUTES.invoiceDetail(task.entityId),
        label: t("tasks.source.invoice"),
      };
    case TaskEntityType.Lease:
      return {
        href: ROUTES.leaseDetail(task.entityId),
        label: t("tasks.source.lease"),
      };
    case TaskEntityType.Room:
      return {
        href: ROUTES.roomDetail(task.entityId),
        label: t("tasks.source.room"),
      };
    default:
      return null;
  }
}

export const getTaskLocation = (
  task: Pick<Task, "propertyName" | "roomNumber">,
  t: AppTranslator,
) =>
  [
    task.roomNumber && t("common.roomNumber", { number: task.roomNumber }),
    task.propertyName,
  ]
    .filter(Boolean)
    .join(" · ") || null;

export function getTaskFormDefaults(task?: TaskDetail): TaskFormValues {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "normal",
    dueDate: task?.dueDate ?? "",
    propertyId: task?.propertyId ?? "",
    roomId: task?.roomId ?? "",
    assigneeId: task?.assignee?.id ?? "",
  };
}

export function toCreateTaskPayload(values: TaskFormValues): CreateTaskPayload {
  const description = values.description.trim();
  return {
    title: values.title.trim(),
    description: description || undefined,
    priority: values.priority,
    dueDate: values.dueDate || undefined,
    propertyId: values.propertyId || undefined,
    roomId: (values.propertyId && values.roomId) || undefined,
    assigneeId: values.assigneeId || undefined,
  };
}

export function toUpdateTaskPayload(
  task: TaskDetail,
  values: TaskFormValues,
): UpdateTaskPayload {
  const payload: UpdateTaskPayload = {};

  if (!isSystemTask(task)) {
    const title = values.title.trim();
    const description = values.description.trim() || null;
    const dueDate = values.dueDate || null;
    if (title !== task.title) payload.title = title;
    if (description !== task.description) payload.description = description;
    if (dueDate !== task.dueDate) payload.dueDate = dueDate;
  }

  if (values.priority !== task.priority) payload.priority = values.priority;

  const assigneeId = values.assigneeId || null;
  if (assigneeId !== (task.assignee?.id ?? null)) {
    payload.assigneeId = assigneeId;
  }

  return payload;
}

export type SnoozeOption = { label: string; until: string };

export function getSnoozeOptions(
  today: string,
  t: AppTranslator,
): SnoozeOption[] {
  const day = dayjs(today);
  const nextMonday = day
    .add((8 - day.day()) % 7 || 7, "day")
    .format(DateFormat.Date);
  const relative: SnoozeOption[] = [
    {
      label: t("tasks.snooze.tomorrow"),
      until: day.add(1, "day").format(DateFormat.Date),
    },
    {
      label: t("tasks.snooze.in3Days"),
      until: day.add(3, "day").format(DateFormat.Date),
    },
    {
      label: t("tasks.snooze.inAWeek"),
      until: day.add(7, "day").format(DateFormat.Date),
    },
  ];
  // "Next Monday" lands on one of the relative days on Sunday, Friday and
  // Monday: keep the named option and drop the duplicate
  return [
    ...relative.filter((option) => option.until !== nextMonday),
    { label: t("tasks.snooze.nextMonday"), until: nextMonday },
  ].sort((a, b) => a.until.localeCompare(b.until));
}
