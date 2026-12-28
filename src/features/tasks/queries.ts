import {
  keepPreviousData,
  useQuery,
  type QueryClient,
} from "@tanstack/react-query";
import { tasksApi } from "./api";
import type { GetTaskSummaryParams, GetTasksParams } from "./types";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (params: GetTasksParams) => [...taskKeys.lists(), params] as const,
  summaries: () => [...taskKeys.all, "summary"] as const,
  summary: (params: GetTaskSummaryParams) =>
    [...taskKeys.summaries(), params] as const,
  detail: (id: string) => [...taskKeys.all, "detail", id] as const,
};

export function invalidateSystemTasks(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: taskKeys.all });
}

export function useTasks(params: GetTasksParams) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: ({ signal }) => tasksApi.getTasks(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useTaskSummary(
  params: GetTaskSummaryParams = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: taskKeys.summary(params),
    queryFn: ({ signal }) => tasksApi.getTaskSummary(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useTask(id: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn: ({ signal }) => tasksApi.getTask(id, signal),
    enabled: options.enabled ?? true,
  });
}
