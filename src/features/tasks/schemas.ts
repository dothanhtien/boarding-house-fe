import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import {
  TASK_CANCEL_REASON_MAX_LENGTH,
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  TaskPriority,
} from "./constants";

export const buildTaskFormSchema = (t: AppTranslator) =>
  z.object({
    title: z
      .string()
      .refine(
        (value) => value.trim() !== "",
        t("validation.required", { label: t("tasks.form.title") }),
      )
      .refine(
        (value) => value.trim().length <= TASK_TITLE_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("tasks.form.title"),
          max: TASK_TITLE_MAX_LENGTH,
        }),
      ),
    description: z.string().refine(
      (value) => value.trim().length <= TASK_DESCRIPTION_MAX_LENGTH,
      t("validation.tooLong", {
        label: t("common.fields.description"),
        max: TASK_DESCRIPTION_MAX_LENGTH,
      }),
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

export type TaskFormValues = z.infer<ReturnType<typeof buildTaskFormSchema>>;

export const buildSystemTaskFormSchema = (t: AppTranslator) =>
  buildTaskFormSchema(t).extend({
    title: z.string(),
    description: z.string(),
  });

export const buildCancelTaskSchema = (t: AppTranslator) =>
  z.object({
    reason: z
      .string()
      .refine(
        (value) => value.trim() !== "",
        t("validation.required", { label: t("common.fields.reason") }),
      )
      .refine(
        (value) => value.trim().length <= TASK_CANCEL_REASON_MAX_LENGTH,
        t("validation.tooLong", {
          label: t("common.fields.reason"),
          max: TASK_CANCEL_REASON_MAX_LENGTH,
        }),
      ),
  });

export type CancelTaskFormValues = z.infer<
  ReturnType<typeof buildCancelTaskSchema>
>;
