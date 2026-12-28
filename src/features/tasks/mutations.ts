import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { tasksApi } from "./api";
import { taskKeys } from "./queries";
import type {
  CancelTaskPayload,
  CreateTaskPayload,
  TaskDetail,
  UpdateTaskPayload,
} from "./types";

async function onTaskChanged(queryClient: QueryClient, task: TaskDetail) {
  const detailKey = taskKeys.detail(task.id);
  await queryClient.cancelQueries({ queryKey: detailKey, exact: true });
  queryClient.setQueryData(detailKey, task);
  queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  queryClient.invalidateQueries({ queryKey: taskKeys.summaries() });
}

function invalidateTask(queryClient: QueryClient, id: string) {
  queryClient.invalidateQueries({ queryKey: taskKeys.detail(id) });
  queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  queryClient.invalidateQueries({ queryKey: taskKeys.summaries() });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation<TaskDetail, ApiError, CreateTaskPayload>({
    mutationFn: (payload) => tasksApi.createTask(payload),
    onSuccess: (data) => onTaskChanged(queryClient, data),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation<
    TaskDetail,
    ApiError,
    { id: string; payload: UpdateTaskPayload }
  >({
    mutationFn: ({ id, payload }) => tasksApi.updateTask(id, payload),
    onSuccess: (data) => onTaskChanged(queryClient, data),
    onError: (_error, { id }) => invalidateTask(queryClient, id),
  });
}

export function useStartTask() {
  const queryClient = useQueryClient();

  return useMutation<TaskDetail, ApiError, string>({
    mutationFn: (id) => tasksApi.startTask(id),
    onSuccess: (data) => onTaskChanged(queryClient, data),
    onError: (_error, id) => invalidateTask(queryClient, id),
  });
}

export function useCompleteTask() {
  const queryClient = useQueryClient();

  return useMutation<TaskDetail, ApiError, string>({
    mutationFn: (id) => tasksApi.completeTask(id),
    onSuccess: (data) => onTaskChanged(queryClient, data),
    onError: (_error, id) => invalidateTask(queryClient, id),
  });
}

export function useCancelTask() {
  const queryClient = useQueryClient();

  return useMutation<
    TaskDetail,
    ApiError,
    { id: string; payload: CancelTaskPayload }
  >({
    mutationFn: ({ id, payload }) => tasksApi.cancelTask(id, payload),
    onSuccess: (data) => onTaskChanged(queryClient, data),
    onError: (_error, { id }) => invalidateTask(queryClient, id),
  });
}
