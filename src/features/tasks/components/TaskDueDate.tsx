import React from "react";
import dayjs from "dayjs";
import { Moon } from "lucide-react";
import type { Task } from "@/features/tasks/types";
import {
  isTaskDueToday,
  isTaskOpen,
  isTaskSnoozed,
} from "@/features/tasks/utils";
import { DateFormat, formatDate } from "@/utils/date";

interface TaskDueDateProps {
  task: Pick<Task, "dueDate" | "isOverdue" | "status" | "snoozedUntil">;
  today: string;
}

export const TaskDueDate: React.FC<TaskDueDateProps> = ({ task, today }) => {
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
        {formatDate(task.dueDate, DateFormat.Date, "No due date")}
      </span>
      {isOpen && task.isOverdue && (
        <span className="text-theme-xs text-error-500 block font-normal">
          {daysLate === 1 ? "1 day late" : `${daysLate} days late`}
        </span>
      )}
      {isDueToday && (
        <span className="text-theme-xs text-warning-500 block font-normal">
          Today
        </span>
      )}
      {isTaskSnoozed(task, today) && (
        <span className="text-theme-xs inline-flex items-center gap-1 font-normal text-gray-500 dark:text-gray-400">
          <Moon className="h-3 w-3" aria-hidden />
          Until {formatDate(task.snoozedUntil, DateFormat.Date)}
        </span>
      )}
    </span>
  );
};
