import React from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import { ROUTES } from "@/config/routeDefinition";
import type { Task } from "@/features/tasks/types";
import { describeTask, getTaskLocation } from "@/features/tasks/utils";
import {
  TaskKindBadge,
  TaskPriorityBadge,
  TaskStatusBadge,
} from "./TaskBadges";
import { TaskDueDate } from "./TaskDueDate";

interface TasksTableProps {
  tasks: Task[];
  today: string;
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  emptyMessage: string;
}

const TaskTitle: React.FC<{ task: Task }> = ({ task }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const { title, detail } = describeTask(task, t, formatDate);

  return (
    <div className="min-w-0">
      <Link
        href={ROUTES.taskDetail(task.id)}
        className="text-brand-500 hover:text-brand-600 font-medium"
      >
        {title}
      </Link>
      {detail && (
        <p className="text-theme-xs mt-0.5 text-gray-500 dark:text-gray-400">
          {detail}
        </p>
      )}
    </div>
  );
};

const AssigneeName: React.FC<{ task: Task }> = ({ task }) => {
  const t = useTranslations("tasks");

  return task.assignee ? (
    <span className="text-gray-800 dark:text-white/90">
      {task.assignee.fullName}
    </span>
  ) : (
    <span className="text-gray-400 italic">{t("unassigned")}</span>
  );
};

const TaskCard: React.FC<{
  task: Task;
  today: string;
}> = ({ task, today }) => {
  const t = useTranslations();

  const location = getTaskLocation(task, t);

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <TaskTitle task={task} />
        <TaskPriorityBadge priority={task.priority} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TaskKindBadge kind={task.kind} />
        <TaskStatusBadge status={task.status} />
        {location && <span className="text-theme-xs">{location}</span>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <AssigneeName task={task} />
        <div className="text-right">
          <TaskDueDate task={task} today={today} />
        </div>
      </div>
    </div>
  );
};

export const TasksTable: React.FC<TasksTableProps> = ({
  tasks,
  today,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  emptyMessage,
}) => {
  const t = useTranslations();

  const columns: SortableColumn<Task>[] = [
    {
      label: t("tasks.due"),
      field: "dueDate",
      render: (task) => <TaskDueDate task={task} today={today} />,
    },
    {
      label: t("tasks.single"),
      render: (task) => <TaskTitle task={task} />,
    },
    {
      label: t("common.fields.type"),
      render: (task) => <TaskKindBadge kind={task.kind} />,
    },
    {
      label: t("common.fields.room"),
      render: (task) =>
        task.propertyName ? (
          <div>
            <p className="text-gray-800 dark:text-white/90">
              {task.roomNumber
                ? t("common.roomNumber", { number: task.roomNumber })
                : t("tasks.wholeProperty")}
            </p>
            <p className="text-theme-xs">{task.propertyName}</p>
          </div>
        ) : (
          "—"
        ),
    },
    {
      label: t("tasks.assignee"),
      render: (task) => <AssigneeName task={task} />,
    },
    {
      label: t("tasks.priorityLabel"),
      field: "priority",
      render: (task) => <TaskPriorityBadge priority={task.priority} />,
    },
    {
      label: t("common.fields.status"),
      render: (task) => <TaskStatusBadge status={task.status} />,
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={tasks}
      rowKey={(task) => task.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage}
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(task) => <TaskCard task={task} today={today} />}
    />
  );
};
