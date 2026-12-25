"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PageTitle } from "@/components/common/PageTitle";
import Checkbox from "@/components/form/input/Checkbox";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { usePropertyLookup } from "@/features/properties/queries";
import {
  TASK_KIND_OPTIONS,
  TASK_STATUS_OPTIONS,
  type TaskStatus,
} from "@/features/tasks/constants";
import { useTaskSummary, useTasks } from "@/features/tasks/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { PlusIcon } from "@/icons";
import { getUtcToday } from "@/utils/date";
import { TaskFormModal } from "./TaskFormModal";
import { TaskSummaryTiles } from "./TaskSummaryTiles";
import { TasksTable } from "./TasksTable";

const PAGE_SIZE = 20;

export const TasksView: React.FC = () => {
  const {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
    resetPage,
  } = useListPageState();
  const [propertyId, setPropertyId] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState<TaskStatus | "">("");
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [includeSnoozed, setIncludeSnoozed] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const router = useRouter();
  // The BE decides "overdue" in UTC: use the same day here
  const today = getUtcToday();

  const { data: properties = [] } = usePropertyLookup();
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

  const hasFilters = !!(
    propertyId ||
    kind ||
    status ||
    assignedToMe ||
    includeSnoozed ||
    search
  );

  const changeFilter =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      resetPage();
    };

  const kindOptions = TASK_KIND_OPTIONS.map((option) => {
    const count = summary?.byKind[option.value];
    return {
      value: option.value,
      label: count ? `${option.label} (${count})` : option.label,
    };
  });

  return (
    <div>
      <PageTitle title="Tasks" />

      <div className="space-y-5">
        <TaskSummaryTiles
          summary={summary}
          isLoading={isSummaryLoading}
          assignedToMe={assignedToMe}
          isOpenStatusFilter={!status}
          onAssignedToMeChange={changeFilter((value: boolean) => {
            setAssignedToMe(value);
            setStatus("");
          })}
        />

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <SearchInput
              className="w-full lg:max-w-xs"
              placeholder="Search tasks"
              onSearchChange={setSearch}
            />
            <Label htmlFor="taskPropertyFilter" className="sr-only">
              Property
            </Label>
            <Select
              id="taskPropertyFilter"
              className="lg:w-48"
              options={properties.map((property) => ({
                value: property.id,
                label: property.name,
              }))}
              placeholder="All properties"
              value={propertyId}
              onChange={changeFilter(setPropertyId)}
            />
            <Label htmlFor="taskKindFilter" className="sr-only">
              Type
            </Label>
            <Select
              id="taskKindFilter"
              className="lg:w-52"
              options={kindOptions}
              placeholder="All types"
              value={kind}
              onChange={changeFilter(setKind)}
            />
            <Label htmlFor="taskStatusFilter" className="sr-only">
              Status
            </Label>
            <Select
              id="taskStatusFilter"
              className="lg:w-48"
              options={TASK_STATUS_OPTIONS}
              placeholder="Open & in progress"
              value={status}
              onChange={changeFilter((value: string) =>
                setStatus(value as TaskStatus | ""),
              )}
            />
            <Checkbox
              id="taskIncludeSnoozed"
              label="Show snoozed"
              checked={includeSnoozed}
              onChange={changeFilter(setIncludeSnoozed)}
            />
          </div>

          <Button
            size="sm"
            className="shrink-0"
            startIcon={<PlusIcon />}
            onClick={() => setIsCreating(true)}
          >
            New task
          </Button>
        </div>

        {error && <p className="text-error-500 text-sm">{error.message}</p>}

        <TasksTable
          tasks={data?.items ?? []}
          today={today}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          emptyMessage={
            hasFilters
              ? "No tasks match these filters."
              : "Nothing to do right now."
          }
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
