"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Checkbox from "@/components/form/input/Checkbox";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { usePropertyFilter } from "@/features/properties/usePropertyFilter";
import { TaskKind, TaskStatus } from "@/features/tasks/constants";
import { useTaskSummary, useTasks } from "@/features/tasks/queries";
import { parseTaskListQuery } from "@/features/tasks/utils";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { PlusIcon } from "@/icons";
import { getUtcToday } from "@/utils/date";
import { TaskFormModal } from "./TaskFormModal";
import { TaskSummaryTiles } from "./TaskSummaryTiles";
import { TasksTable } from "./TasksTable";

const PAGE_SIZE = 20;

export const TasksView: React.FC = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
  } = useListPageState();
  const [
    { propertyId: urlPropertyId, kind, status, assignedToMe, includeSnoozed },
    updateFilters,
  ] = useUrlFilters({ parse: parseTaskListQuery, toHref: ROUTES.tasks });
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  // The BE decides "overdue" in UTC: use the same day here
  const today = getUtcToday();

  const { properties, propertyId } = usePropertyFilter(urlPropertyId);
  const { data: summary, isLoading: isSummaryLoading } = useTaskSummary({
    propertyId: propertyId || undefined,
  });
  const { data, isLoading, isFetching, error } = useTasks({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    kind: kind || undefined,
    status: status || undefined,
    assignedToMe: assignedToMe || undefined,
    includeSnoozed: includeSnoozed || undefined,
    sortBy,
    sortOrder,
  });

  useClampPage(page, isFetching ? undefined : data?.totalPages);

  const hasFilters = !!(
    propertyId ||
    kind ||
    status ||
    assignedToMe ||
    includeSnoozed ||
    search
  );

  const kindOptions = Object.values(TaskKind).map((value) => {
    const count = summary?.byKind[value];
    const label = t(`tasks.kind.${value}`);
    return { value, label: count ? `${label} (${count})` : label };
  });

  return (
    <div>
      <PageTitle title={t("tasks.title")} />

      <div className="space-y-5">
        <TaskSummaryTiles
          summary={summary}
          isLoading={isSummaryLoading}
          assignedToMe={assignedToMe}
          isOpenStatusFilter={!status}
          onAssignedToMeChange={(value) =>
            updateFilters({ assignedToMe: value, status: "" })
          }
        />

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <SearchInput
              className="w-full lg:max-w-xs"
              placeholder={t("tasks.searchPlaceholder")}
              value={search}
              onSearchChange={setSearch}
            />
            <Label htmlFor="taskPropertyFilter" className="sr-only">
              {t("common.fields.property")}
            </Label>
            <Select
              id="taskPropertyFilter"
              className="lg:w-48"
              options={properties.map((property) => ({
                value: property.id,
                label: property.name,
              }))}
              placeholder={t("common.allProperties")}
              value={propertyId}
              onChange={(value) => updateFilters({ propertyId: value })}
            />
            <Label htmlFor="taskKindFilter" className="sr-only">
              {t("common.fields.type")}
            </Label>
            <Select
              id="taskKindFilter"
              className="lg:w-52"
              options={kindOptions}
              placeholder={t("tasks.allTypes")}
              value={kind}
              onChange={(value) =>
                updateFilters({ kind: value as TaskKind | "" })
              }
            />
            <Label htmlFor="taskStatusFilter" className="sr-only">
              {t("common.fields.status")}
            </Label>
            <Select
              id="taskStatusFilter"
              className="lg:w-48"
              options={Object.values(TaskStatus).map((value) => ({
                value,
                label: t(`tasks.status.${value}`),
              }))}
              placeholder={t("tasks.openAndInProgress")}
              value={status}
              onChange={(value) =>
                updateFilters({ status: value as TaskStatus | "" })
              }
            />
            <Checkbox
              id="taskIncludeSnoozed"
              label={t("tasks.showSnoozed")}
              checked={includeSnoozed}
              onChange={(checked) => updateFilters({ includeSnoozed: checked })}
            />
          </div>

          <Button
            size="sm"
            className="shrink-0"
            startIcon={<PlusIcon />}
            onClick={() => setIsCreating(true)}
          >
            {t("tasks.new")}
          </Button>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <TasksTable
          tasks={data?.items ?? []}
          today={today}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          emptyMessage={hasFilters ? t("tasks.noMatch") : t("tasks.none")}
        />

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              handlePageChange(nextPage, data.totalPages)
            }
          />
        )}
      </div>

      {isCreating && (
        <TaskFormModal
          onClose={() => setIsCreating(false)}
          onCreated={(task) => router.push(ROUTES.taskDetail(task.id))}
        />
      )}
    </div>
  );
};
