import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import type { InvoiceGenerationRun } from "@/features/invoices/types";
import {
  describeRunTrigger,
  formatBillingMonth,
  formatRunDuration,
} from "@/features/invoices/utils";
import { useActorName } from "@/hooks/useActorName";
import { DateStyle } from "@/utils/date";
import { GenerationRunResult } from "./GenerationRunResult";

interface GenerationRunsTableProps {
  runs: InvoiceGenerationRun[];
  getPropertyName: (propertyId: string | null) => string;
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  emptyMessage: string;
}

const SkippedToggle: React.FC<{
  run: InvoiceGenerationRun;
  isExpanded: boolean;
  onToggle: () => void;
}> = ({ run, isExpanded, onToggle }) => {
  const t = useTranslations("invoices");

  if (run.skippedCount === 0) return <>0</>;
  const Icon = isExpanded ? ChevronUp : ChevronDown;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isExpanded}
      aria-label={
        isExpanded
          ? t("runs.hideSkipped", { count: run.skippedCount })
          : t("runs.showSkipped", { count: run.skippedCount })
      }
      className="text-brand-500 hover:text-brand-600 inline-flex items-center gap-1 font-medium"
    >
      {run.skippedCount}
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
};

export const GenerationRunsTable: React.FC<GenerationRunsTableProps> = ({
  runs,
  getPropertyName,
  isLoading,
  isFetching,
  hasError,
  emptyMessage,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const actorName = useActorName();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const renderToggle = (run: InvoiceGenerationRun) => (
    <SkippedToggle
      run={run}
      isExpanded={run.id === expandedId}
      onToggle={() =>
        setExpandedId((current) => (current === run.id ? null : run.id))
      }
    />
  );
  const renderResult = (run: InvoiceGenerationRun) =>
    run.id === expandedId ? <GenerationRunResult run={run} /> : null;

  const columns: SortableColumn<InvoiceGenerationRun>[] = [
    {
      label: t("invoices.runs.startedAt"),
      render: (run) => formatDate(run.startedAt, DateStyle.DateTime),
    },
    {
      label: t("invoices.month"),
      render: (run) => formatBillingMonth(run.billingMonth),
    },
    {
      label: t("common.fields.property"),
      render: (run) => getPropertyName(run.propertyId),
    },
    {
      label: t("invoices.runs.triggeredBy"),
      render: (run) => describeRunTrigger(run, actorName, t),
    },
    { label: t("invoices.runs.created"), render: (run) => run.createdCount },
    { label: t("invoices.runs.skipped"), render: renderToggle },
    {
      label: t("invoices.runs.duration"),
      render: (run) => formatRunDuration(run.startedAt, run.finishedAt, t),
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={runs}
      rowKey={(run) => run.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      emptyMessage={emptyMessage}
      renderExpandedRow={renderResult}
      renderMobileCard={(run) => (
        <div className="text-theme-sm space-y-2 px-4 py-4 text-gray-500 dark:text-gray-400">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 font-medium text-gray-800 dark:text-white/90">
              {getPropertyName(run.propertyId)}
            </p>
            <p className="shrink-0">{formatBillingMonth(run.billingMonth)}</p>
          </div>
          <p className="text-theme-xs">
            {formatDate(run.startedAt, DateStyle.DateTime)} ·{" "}
            {formatRunDuration(run.startedAt, run.finishedAt, t)} ·{" "}
            {describeRunTrigger(run, actorName, t)}
          </p>
          <div className="flex items-center gap-4">
            <span>
              {t("invoices.runs.createdCount", { count: run.createdCount })}
            </span>
            <span className="inline-flex items-center gap-1">
              {t("invoices.runs.skippedLabel")} {renderToggle(run)}
            </span>
          </div>
          {renderResult(run)}
        </div>
      )}
    />
  );
};
