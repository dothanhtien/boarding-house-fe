import { api } from "@/lib/axios";
import type {
  CancelTaskPayload,
  CreateTaskPayload,
  GetTaskSummaryParams,
  GetTasksParams,
  GetTasksResponse,
  TaskDetail,
  TaskSummary,
  UpdateTaskPayload,
} from "./types";

export const tasksApi = {
  async getTasks(
    params: GetTasksParams,
    signal?: AbortSignal,
  ): Promise<GetTasksResponse> {
    const res = await api.get<GetTasksResponse>("/tasks", { params, signal });
    return res.data;
  },

  async getTaskSummary(
    params: GetTaskSummaryParams,
    signal?: AbortSignal,
  ): Promise<TaskSummary> {
    const res = await api.get<TaskSummary>("/tasks/summary", {
      params,
      signal,
    });
    return res.data;
  },

  async getTask(id: string, signal?: AbortSignal): Promise<TaskDetail> {
    const res = await api.get<TaskDetail>(`/tasks/${id}`, { signal });
    return res.data;
  },

  async createTask(payload: CreateTaskPayload): Promise<TaskDetail> {
    const res = await api.post<TaskDetail>("/tasks", payload);
    return res.data;
  },

  async updateTask(
    id: string,
    payload: UpdateTaskPayload,
  ): Promise<TaskDetail> {
    const res = await api.patch<TaskDetail>(`/tasks/${id}`, payload);
    return res.data;
  },

  async startTask(id: string): Promise<TaskDetail> {
    const res = await api.post<TaskDetail>(`/tasks/${id}/start`);
    return res.data;
  },

  async completeTask(id: string): Promise<TaskDetail> {
    const res = await api.post<TaskDetail>(`/tasks/${id}/complete`);
    return res.data;
  },

  async cancelTask(
    id: string,
    payload: CancelTaskPayload,
  ): Promise<TaskDetail> {
    const res = await api.post<TaskDetail>(`/tasks/${id}/cancel`, payload);
    return res.data;
  },
};
