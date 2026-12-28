import React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { DateStyle } from "@/utils/date";

export interface StatusTimelineEntry {
  id: string;
  from: React.ReactNode | null;
  to: React.ReactNode;
  actor: string;
  at: string;
  reason?: string | null;
}

interface StatusTimelineProps {
  entries: StatusTimelineEntry[];
  isLoading?: boolean;
  error?: { message: string } | null;
  emptyMessage?: string;
}

const LIST_CLASS_NAME =
  "relative ml-2 border-l border-gray-200 dark:border-gray-800";
const ITEM_CLASS_NAME = "relative mb-5 pl-5 last:mb-0";

const TimelineDot: React.FC<{ isCurrent?: boolean }> = ({
  isCurrent = false,
}) => (
  <span
    className={`absolute top-1.5 -left-[5px] h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-gray-900 ${
      isCurrent ? "bg-brand-500" : "bg-gray-300 dark:bg-gray-600"
    }`}
  />
);

export const StatusTimeline: React.FC<StatusTimelineProps> = ({
  entries,
  isLoading = false,
  error,
  emptyMessage,
}) => {
  const t = useTranslations("ui.timeline");
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();

  if (isLoading) {
    return (
      <SkeletonRegion>
        <ol className={LIST_CLASS_NAME}>
          {Array.from({ length: 3 }).map((_, index) => (
            <li key={index} className={ITEM_CLASS_NAME}>
              <TimelineDot />
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="mt-2 h-3 w-40" />
            </li>
          ))}
        </ol>
      </SkeletonRegion>
    );
  }

  if (error)
    return (
      <p className="text-error-500 text-sm">
        {localizeApiError(error).message}
      </p>
    );

  if (entries.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {emptyMessage ?? t("empty")}
      </p>
    );
  }

  const newestFirst = [...entries].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <ol className={LIST_CLASS_NAME}>
      {newestFirst.map((entry, index) => (
        <li key={entry.id} className={ITEM_CLASS_NAME}>
          <TimelineDot isCurrent={index === 0} />
          <div className="flex flex-wrap items-center gap-2">
            {entry.from ? (
              <>
                {entry.from}
                <ArrowRight
                  className="h-3.5 w-3.5 text-gray-400"
                  aria-label={t("to")}
                />
              </>
            ) : (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {t("createdAs")}
              </span>
            )}
            {entry.to}
          </div>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {formatDate(entry.at, DateStyle.DateTime)} · {entry.actor}
          </p>
          {entry.reason && (
            <p className="mt-1 text-sm whitespace-pre-line text-gray-700 dark:text-gray-300">
              {entry.reason}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
};
