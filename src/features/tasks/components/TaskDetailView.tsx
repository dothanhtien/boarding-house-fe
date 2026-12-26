"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  ArrowUpRight,
  CircleCheck,
  CircleX,
  Moon,
  Play,
  SquarePen,
} from "lucide-react";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { Card } from "@/components/ui/card";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import {
  SkeletonCard,
  SkeletonInfoGrid,
  SkeletonList,
  SkeletonRegion,
  SkeletonSummary,
} from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import {
  useCompleteTask,
  useStartTask,
  useUpdateTask,
} from "@/features/tasks/mutations";
import { useTask } from "@/features/tasks/queries";
import type { TaskDetail } from "@/features/tasks/types";
import {
  canCloseTask,
  canStartTask,
  describeTask,
  getSnoozeOptions,
  getTaskSourceLink,
  isSystemTask,
  isTaskOpen,
  isTaskSnoozed,
} from "@/features/tasks/utils";
import { ChevronLeftIcon } from "@/icons";
import type { ApiError } from "@/lib/axios";
import { DateStyle, getUtcToday } from "@/utils/date";
import { CancelTaskModal } from "./CancelTaskModal";
import {
  TaskKindBadge,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskDueDate } from "./TaskDueDate";
import { TaskFormModal } from "./TaskFormModal";
import { TaskStatusTimeline } from "./TaskStatusTimeline";

interface TaskDetailViewProps {
  taskId: string;
}

const linkClassName = "text-brand-500 hover:text-brand-600 hover:underline";

const primaryButtonClassName =
  "shadow-theme-xs bg-brand-500 hover:bg-brand-600 focus-visible:ring-brand-500/20 disabled:bg-brand-300 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden disabled:cursor-not-allowed sm:w-auto";

const outlineButtonClassName =
  "shadow-theme-xs inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200";

const dangerButtonClassName =
  "shadow-theme-xs bg-error-500 hover:bg-error-600 focus-visible:ring-error-500/20 disabled:bg-error-300 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden disabled:cursor-not-allowed sm:w-auto";

const TaskDetailSkeleton: React.FC = () => (
  <SkeletonRegion className="space-y-6">
    <Card>
      <SkeletonSummary showAmount={false} actions={3} announce={false} />
    </Card>
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
      <div className="flex flex-col gap-6 xl:col-start-2 xl:row-start-1">
        <SkeletonCard announce={false}>
          <SkeletonInfoGrid
            count={6}
            className="grid grid-cols-2 gap-4"
            announce={false}
          />
        </SkeletonCard>
      </div>
      <div className="flex flex-col gap-6 xl:col-start-1 xl:row-start-1">
        <SkeletonCard announce={false}>
          <SkeletonList rows={3} variant="divided" announce={false} />
        </SkeletonCard>
      </div>
    </div>
  </SkeletonRegion>
);

const SnoozeCard: React.FC<{
  task: TaskDetail;
  today: string;
  isBusy: boolean;
  onSnooze: (until: string | null) => void;
}> = ({ task, today, isBusy, onSnooze }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <Card>
      <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
        {t("tasks.snooze.title")}
      </h4>
      {isTaskSnoozed(task, today) ? (
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Moon className="h-4 w-4 text-gray-400" aria-hidden />
            {t("tasks.snooze.hiddenUntil", {
              date: formatDate(task.snoozedUntil, DateStyle.Date),
            })}
          </p>
          <Button
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => onSnooze(null)}
          >
            {t("tasks.snooze.undo")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("tasks.snooze.hint")}
          </p>
          <Select
            id="taskSnooze"
            placeholder={t("tasks.snooze.placeholder")}
            options={getSnoozeOptions(today, t).map((option) => ({
              value: option.until,
              label: `${option.label} (${formatDate(option.until, DateStyle.Date)})`,
            }))}
            value=""
            disabled={isBusy}
            onChange={(until) => until && onSnooze(until)}
          />
        </div>
      )}
    </Card>
  );
};

export const TaskDetailView: React.FC<TaskDetailViewProps> = ({ taskId }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const [isEditing, setIsEditing] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const { data: task, isLoading, error } = useTask(taskId);
  const startTaskMutation = useStartTask();
  const completeTaskMutation = useCompleteTask();
  const updateTaskMutation = useUpdateTask();
  const isBusy =
    startTaskMutation.isPending ||
    completeTaskMutation.isPending ||
    updateTaskMutation.isPending;
  // The BE decides "overdue" in UTC: use the same day here
  const today = getUtcToday();

  const onError = (error: ApiError) =>
    toast.error(localizeApiError(error).message);

  const snooze = (until: string | null) =>
    updateTaskMutation.mutate(
      { id: taskId, payload: { snoozedUntil: until } },
      {
        onSuccess: () =>
          toast.success(
            until
              ? t("tasks.snooze.done", {
                  date: formatDate(until, DateStyle.Date),
                })
              : t("tasks.snooze.undone"),
          ),
        onError,
      },
    );

  const described = task ? describeTask(task, t, formatDate) : null;
  const sourceLink = task ? getTaskSourceLink(task, t) : null;
  const isOpen = !!task && isTaskOpen(task);

  if (task && !isOpen && (isEditing || isCancelling)) {
    setIsEditing(false);
    setIsCancelling(false);
  }

  return (
    <div>
      <PageTitle title={t("tasks.single")} />

      <Link
        href={ROUTES.tasks}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {t("tasks.back")}
      </Link>

      {isLoading && <TaskDetailSkeleton />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {task && described && (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {described.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <TaskStatusBadge status={task.status} />
                    <TaskPriorityBadge priority={task.priority} />
                    <TaskKindBadge kind={task.kind} />
                  </div>
                </div>
                {described.detail && (
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    {described.detail}
                  </p>
                )}
                {sourceLink && (
                  <Link
                    href={sourceLink.href}
                    className={`mt-2 inline-flex items-center gap-1 text-sm font-medium ${linkClassName}`}
                  >
                    {sourceLink.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  {task.closedAt
                    ? t("tasks.detail.createdAndClosed", {
                        created: formatDate(task.createdAt, DateStyle.DateTime),
                        closed: formatDate(task.closedAt, DateStyle.DateTime),
                      })
                    : t("tasks.detail.createdAt", {
                        date: formatDate(task.createdAt, DateStyle.DateTime),
                      })}
                </p>
              </div>

              {isOpen && (
                <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                  {canCloseTask(task) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        completeTaskMutation.mutate(task.id, {
                          onSuccess: () =>
                            toast.success(t("tasks.detail.done")),
                          onError,
                        })
                      }
                      className={primaryButtonClassName}
                    >
                      <CircleCheck className="h-4 w-4" aria-hidden />
                      {t("tasks.detail.markDone")}
                    </button>
                  )}
                  {canStartTask(task) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        startTaskMutation.mutate(task.id, {
                          onSuccess: () =>
                            toast.success(t("tasks.detail.started")),
                          onError,
                        })
                      }
                      className={outlineButtonClassName}
                    >
                      <Play className="h-4 w-4" aria-hidden />
                      {t("tasks.detail.start")}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setIsEditing(true)}
                    className={outlineButtonClassName}
                  >
                    <SquarePen className="h-4 w-4" aria-hidden />
                    {t("common.actions.edit")}
                  </button>
                  {canCloseTask(task) && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setIsCancelling(true)}
                      className={dangerButtonClassName}
                    >
                      <CircleX className="h-4 w-4" aria-hidden />
                      {t("tasks.cancel")}
                    </button>
                  )}
                </div>
              )}
            </div>

            {isSystemTask(task) && isOpen && (
              <p className="border-brand-500/30 bg-brand-50 dark:bg-brand-500/10 mt-6 rounded-lg border px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                {sourceLink
                  ? t("tasks.detail.systemHintWithAction", {
                      action: sourceLink.label,
                    })
                  : t("tasks.detail.systemHint")}
              </p>
            )}
          </Card>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]">
            <div className="flex flex-col gap-6 xl:col-start-2 xl:row-start-1">
              <Card>
                <h4 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
                  {t("tasks.detail.details")}
                </h4>
                <div className="grid grid-cols-2 gap-4 lg:gap-7">
                  <InfoItem
                    label={t("tasks.dueDate")}
                    value={<TaskDueDate task={task} today={today} />}
                  />
                  <InfoItem
                    label={t("tasks.assignee")}
                    value={task.assignee?.fullName ?? t("tasks.unassigned")}
                  />
                  <InfoItem
                    label={t("common.fields.room")}
                    value={
                      task.roomId ? (
                        <Link
                          href={ROUTES.roomDetail(task.roomId)}
                          className={linkClassName}
                        >
                          {t("common.roomNumber", {
                            number: task.roomNumber ?? "",
                          })}
                        </Link>
                      ) : task.propertyId ? (
                        t("tasks.wholeProperty")
                      ) : undefined
                    }
                  />
                  <InfoItem
                    label={t("common.fields.property")}
                    value={
                      task.propertyId ? (
                        <Link
                          href={ROUTES.propertyDetail(task.propertyId)}
                          className={linkClassName}
                        >
                          {task.propertyName}
                        </Link>
                      ) : undefined
                    }
                  />
                </div>
              </Card>

              {isOpen && (
                <SnoozeCard
                  task={task}
                  today={today}
                  isBusy={isBusy}
                  onSnooze={snooze}
                />
              )}
            </div>

            <div className="flex flex-col gap-6 xl:col-start-1 xl:row-start-1">
              {task.description && (
                <Card>
                  <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
                    {t("common.fields.description")}
                  </h4>
                  <p className="text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">
                    {task.description}
                  </p>
                </Card>
              )}

              <Card>
                <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
                  {t("common.statusHistory")}
                </h4>
                <TaskStatusTimeline histories={task.statusHistories} />
              </Card>
            </div>
          </div>
        </div>
      )}

      {task && isOpen && isEditing && (
        <TaskFormModal task={task} onClose={() => setIsEditing(false)} />
      )}
      {task && isOpen && isCancelling && (
        <CancelTaskModal task={task} onClose={() => setIsCancelling(false)} />
      )}
    </div>
  );
};
