import React from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import type { TaskSummary } from "@/features/tasks/types";

interface TaskSummaryTilesProps {
  summary: TaskSummary | undefined;
  isLoading: boolean;
  assignedToMe: boolean;
  isOpenStatusFilter: boolean;
  onAssignedToMeChange: (value: boolean) => void;
}

const tileClassName =
  "block w-full rounded-2xl border bg-white p-5 text-left transition dark:bg-white/3";

export const TaskSummaryTiles: React.FC<TaskSummaryTilesProps> = ({
  summary,
  isLoading,
  assignedToMe,
  isOpenStatusFilter,
  onAssignedToMeChange,
}) => {
  const t = useTranslations("tasks");

  const tiles: {
    filter?: "mine" | "all";
    label: string;
    value: number | undefined;
    hint: string;
    tone?: "error" | "warning";
  }[] = [
    {
      label: t("tiles.overdue"),
      value: summary?.overdue,
      hint: t("tiles.overdueHint"),
      tone: "error",
    },
    {
      label: t("tiles.dueToday"),
      value: summary?.dueToday,
      hint: t("tiles.dueTodayHint"),
      tone: "warning",
    },
    {
      filter: "mine",
      label: t("tiles.mine"),
      value: summary?.assignedToMe,
      hint: t("tiles.mineHint"),
    },
    {
      filter: "all",
      label: t("tiles.all"),
      value: summary?.open,
      hint: t("tiles.allHint"),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
      {tiles.map((tile) => {
        const isActive =
          tile.filter !== undefined &&
          isOpenStatusFilter &&
          (tile.filter === "mine") === assignedToMe;
        const hasValue = !!tile.value;
        const className = `${tileClassName} ${
          isActive
            ? "border-brand-500 ring-brand-500/20 dark:border-brand-500 ring-3"
            : "border-gray-200 dark:border-gray-800"
        } ${tile.filter && !isActive ? "hover:border-brand-300 dark:hover:border-brand-800 cursor-pointer" : ""}`;
        const content = (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {tile.label}
            </p>
            {isLoading ? (
              <Skeleton className="mt-3 h-7 w-16" />
            ) : (
              <p
                className={`mt-2 text-2xl font-semibold ${
                  hasValue && tile.tone === "error"
                    ? "text-error-600 dark:text-error-500"
                    : hasValue && tile.tone === "warning"
                      ? "text-warning-600 dark:text-warning-500"
                      : "text-gray-800 dark:text-white/90"
                }`}
              >
                {tile.value ?? "—"}
              </p>
            )}
            <p className="text-theme-xs mt-1 text-gray-500 dark:text-gray-400">
              {tile.hint}
            </p>
          </>
        );

        if (!tile.filter) {
          return (
            <div key={tile.label} className={className}>
              {content}
            </div>
          );
        }

        return (
          <button
            key={tile.label}
            type="button"
            aria-pressed={isActive}
            onClick={() => onAssignedToMeChange(tile.filter === "mine")}
            className={className}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
};
