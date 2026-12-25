import { z } from "zod";
import {
  TASK_CANCEL_REASON_MAX_LENGTH,
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  TaskPriority,
} from "./constants";

const tooLong = (label: string, max: number) =>
  `${label} must not exceed ${max} characters`;

export const taskFormSchema = z.object({
  title: z
    .string()
    .refine((value) => value.trim() !== "", "Title is required")
    .refine(
      (value) => value.trim().length <= TASK_TITLE_MAX_LENGTH,
      tooLong("Title", TASK_TITLE_MAX_LENGTH),
    ),
  description: z
    .string()
    .refine(
      (value) => value.trim().length <= TASK_DESCRIPTION_MAX_LENGTH,
      tooLong("Description", TASK_DESCRIPTION_MAX_LENGTH),
    ),
  priority: z.enum([
    TaskPriority.Low,
    TaskPriority.Normal,
    TaskPriority.High,
    TaskPriority.Urgent,
  ]),
  dueDate: z.string(),
  propertyId: z.string(),
  roomId: z.string(),
  assigneeId: z.string(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export const systemTaskFormSchema = taskFormSchema.extend({
  title: z.string(),
  description: z.string(),
});

export const cancelTaskSchema = z.object({
  reason: z
    .string()
    .refine((value) => value.trim() !== "", "Reason is required")
    .refine(
      (value) => value.trim().length <= TASK_CANCEL_REASON_MAX_LENGTH,
      tooLong("Reason", TASK_CANCEL_REASON_MAX_LENGTH),
    ),
});

export type CancelTaskFormValues = z.infer<typeof cancelTaskSchema>;
