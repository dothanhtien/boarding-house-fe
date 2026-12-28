import React from "react";
import { useTranslations } from "next-intl";
import dayjs from "dayjs";
import { Moon } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import type { Task } from "@/features/tasks/types";
import {
  isTaskDueToday,
  isTaskOpen,
  isTaskSnoozed,
} from "@/features/tasks/utils";
import { DateStyle } from "@/utils/date";

interface TaskDueDateProps {
  task: Pick<Task, "dueDate" | "isOverdue" | "status" | "snoozedUntil">;
  today: string;
}

export const TaskDueDate: React.FC<TaskDueDateProps> = ({ task, today }) => {
  const t = useTranslations("tasks");
  const formatDate = useFormatDate();

  const isOpen = isTaskOpen(task);
  const isDueToday = isTaskDueToday(task, today);
  const daysLate =
    task.isOverdue && task.dueDate
      ? dayjs(today).diff(dayjs(task.dueDate), "day")
      : 0;

  return (
    <span className="block whitespace-nowrap">
      <span
        className={`block ${
          task.isOverdue
            ? "text-error-600 dark:text-error-500 font-medium"
            : isDueToday
              ? "text-warning-600 dark:text-warning-500 font-medium"
              : "text-gray-800 dark:text-white/90"
        }`}
      >
        {formatDate(task.dueDate, DateStyle.Date, t("noDueDate"))}
      </span>
      {isOpen && task.isOverdue && (
        <span className="text-theme-xs text-error-500 block font-normal">
          {t("daysLate", { count: daysLate })}
        </span>
      )}
      {isDueToday && (
        <span className="text-theme-xs text-warning-500 block font-normal">
          {t("today")}
        </span>
      )}
      {isTaskSnoozed(task, today) && (
        <span className="text-theme-xs inline-flex items-center gap-1 font-normal text-gray-500 dark:text-gray-400">
          <Moon className="h-3 w-3" aria-hidden />
          {t("until", { date: formatDate(task.snoozedUntil, DateStyle.Date) })}
        </span>
      )}
    </span>
  );
};
