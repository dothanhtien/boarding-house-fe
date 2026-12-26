"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Form from "@/components/form/Form";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { usePropertyLookup } from "@/features/properties/queries";
import { useAllRoomsOfProperty } from "@/features/rooms/queries";
import { TASK_PRIORITIES } from "@/features/tasks/constants";
import { useAssigneeOptions } from "@/features/tasks/hooks";
import { useCreateTask, useUpdateTask } from "@/features/tasks/mutations";
import {
  buildSystemTaskFormSchema,
  buildTaskFormSchema,
  type TaskFormValues,
} from "@/features/tasks/schemas";
import type { TaskDetail } from "@/features/tasks/types";
import {
  describeTask,
  getTaskFormDefaults,
  isSystemTask,
  toCreateTaskPayload,
  toUpdateTaskPayload,
} from "@/features/tasks/utils";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";

interface TaskFormModalProps {
  // Omitted = create a manual task
  task?: TaskDetail;
  onClose: () => void;
  onCreated?: (task: TaskDetail) => void;
}

const FORM_FIELDS: (keyof TaskFormValues)[] = [
  "title",
  "description",
  "priority",
  "dueDate",
  "propertyId",
  "roomId",
  "assigneeId",
];

const LookupError: React.FC<{
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}> = ({ message, isRetrying, onRetry }) => {
  const t = useTranslations("common");

  return (
    <p className="text-error-500 mt-1.5 text-xs">
      {message}{" "}
      <button
        type="button"
        disabled={isRetrying}
        onClick={onRetry}
        className="cursor-pointer font-medium underline disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRetrying ? t("actions.retrying") : t("actions.retry")}
      </button>
    </p>
  );
};

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  task,
  onClose,
  onCreated,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const [initialTask] = useState(task);
  const isEdit = !!task;
  const isSystem = !!task && isSystemTask(task);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const isPending =
    createTaskMutation.isPending || updateTaskMutation.isPending;

  const schema = useLocalizedSchema(
    isSystem ? buildSystemTaskFormSchema : buildTaskFormSchema,
  );
  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(schema),
    defaultValues: getTaskFormDefaults(task),
    mode: "all",
  });

  const propertyId = useWatch({ control, name: "propertyId" });
  const propertiesQuery = usePropertyLookup({ enabled: !isEdit });
  const roomsQuery = useAllRoomsOfProperty(propertyId, { enabled: !isEdit });
  const properties = propertiesQuery.data ?? [];
  const rooms = roomsQuery.data ?? [];
  const hasNoRooms = !!propertyId && roomsQuery.isSuccess && rooms.length === 0;
  const { options: assigneeOptions, isError: isAssigneesError } =
    useAssigneeOptions(task?.assignee ?? null);

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const onError = (error: ApiError) =>
    applyApiFormErrors(
      localizeApiError(error),
      FORM_FIELDS,
      setError,
      setGeneralError,
    );

  const onSubmit = (values: TaskFormValues) => {
    setGeneralError(null);

    if (!task || !initialTask) {
      createTaskMutation.mutate(toCreateTaskPayload(values), {
        onSuccess: (created) => {
          toast.success(t("tasks.created"));
          onCreated?.(created);
          onClose();
        },
        onError,
      });
      return;
    }

    const payload = toUpdateTaskPayload(initialTask, values);
    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }

    updateTaskMutation.mutate(
      { id: task.id, payload },
      {
        onSuccess: () => {
          toast.success(t("tasks.updated"));
          onClose();
        },
        onError,
      },
    );
  };

  const titleId = isEdit ? "editTaskTitle" : "createTaskTitle";

  return (
    <Modal
      isOpen
      labelledBy={titleId}
      onClose={handleClose}
      className="m-4 max-w-[600px]"
      closeOnBackdropClick={false}
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id={titleId}
          className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {isEdit ? t("tasks.edit") : t("tasks.new")}
        </h4>
        {isSystem && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t.rich("tasks.form.systemHint", {
              title: describeTask(task, t, formatDate).title,
              b: (chunks) => (
                <span className="font-medium text-gray-800 dark:text-white/90">
                  {chunks}
                </span>
              ),
            })}
          </p>
        )}

        <Form onSubmit={handleSubmit(onSubmit)} className="mt-6">
          <div className="flex flex-col gap-5">
            {generalError && (
              <p role="alert" className="text-error-500 text-sm">
                {generalError}
              </p>
            )}

            {!isSystem && (
              <>
                <div>
                  <Label htmlFor="taskTitle">
                    {t("tasks.form.title")}{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="taskTitle"
                    placeholder={t("tasks.form.titlePlaceholder")}
                    disabled={isPending}
                    error={!!errors.title}
                    hint={errors.title?.message}
                    {...register("title")}
                  />
                </div>

                <div>
                  <Label htmlFor="taskDescription">
                    {t("common.fields.description")}
                  </Label>
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <TextArea
                        id="taskDescription"
                        rows={3}
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isPending}
                        error={!!errors.description}
                        hint={errors.description?.message}
                      />
                    )}
                  />
                </div>
              </>
            )}

            {!isEdit && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="taskProperty">
                    {t("common.fields.property")}
                  </Label>
                  <Controller
                    name="propertyId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        id="taskProperty"
                        options={properties.map((property) => ({
                          value: property.id,
                          label: property.name,
                        }))}
                        placeholder={
                          propertiesQuery.isLoading
                            ? t("common.loadingProperties")
                            : t("tasks.form.noProperty")
                        }
                        value={field.value}
                        disabled={isPending}
                        error={!!errors.propertyId}
                        onChange={(value) => {
                          field.onChange(value);
                          setValue("roomId", "");
                        }}
                      />
                    )}
                  />
                  {errors.propertyId ? (
                    <p className="text-error-500 mt-1.5 text-xs">
                      {errors.propertyId.message}
                    </p>
                  ) : (
                    propertiesQuery.isError && (
                      <LookupError
                        message={t("tasks.form.propertiesFailed")}
                        isRetrying={propertiesQuery.isFetching}
                        onRetry={() => propertiesQuery.refetch()}
                      />
                    )
                  )}
                </div>
                <div>
                  <Label htmlFor="taskRoom">{t("common.fields.room")}</Label>
                  <Controller
                    name="roomId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        id="taskRoom"
                        options={rooms.map((room) => ({
                          value: room.id,
                          label: t("common.roomNumber", {
                            number: room.roomNumber,
                          }),
                        }))}
                        placeholder={
                          !propertyId
                            ? t("tasks.form.pickProperty")
                            : roomsQuery.isLoading
                              ? t("common.loadingRooms")
                              : t("tasks.wholeProperty")
                        }
                        value={field.value}
                        disabled={isPending || !propertyId}
                        error={!!errors.roomId}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  {errors.roomId ? (
                    <p className="text-error-500 mt-1.5 text-xs">
                      {errors.roomId.message}
                    </p>
                  ) : roomsQuery.isError ? (
                    <LookupError
                      message={t("tasks.form.roomsFailed")}
                      isRetrying={roomsQuery.isFetching}
                      onRetry={() => roomsQuery.refetch()}
                    />
                  ) : (
                    hasNoRooms && (
                      <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                        {t("tasks.form.noRooms")}
                      </p>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="taskAssignee">{t("tasks.assignee")}</Label>
                <Controller
                  name="assigneeId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="taskAssignee"
                      options={assigneeOptions}
                      placeholder={t("tasks.unassigned")}
                      value={field.value}
                      disabled={isPending}
                      error={!!errors.assigneeId}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.assigneeId ? (
                  <p className="text-error-500 mt-1.5 text-xs">
                    {errors.assigneeId.message}
                  </p>
                ) : (
                  isAssigneesError && (
                    <p className="text-error-500 mt-1.5 text-xs">
                      {t("tasks.form.membersFailed")}
                    </p>
                  )
                )}
              </div>
              <div>
                <Label htmlFor="taskPriority">{t("tasks.priorityLabel")}</Label>
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <Select
                      id="taskPriority"
                      options={TASK_PRIORITIES.map((value) => ({
                        value,
                        label: t(`tasks.priority.${value}`),
                      }))}
                      placeholder={t("tasks.form.selectPriority")}
                      value={field.value}
                      disabled={isPending}
                      error={!!errors.priority}
                      onChange={(value) =>
                        value &&
                        field.onChange(value as TaskFormValues["priority"])
                      }
                    />
                  )}
                />
              </div>
            </div>

            {!isSystem && (
              <div className="sm:w-1/2 sm:pr-2.5">
                <Controller
                  name="dueDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      id="taskDueDate"
                      label={t("tasks.dueDate")}
                      placeholder={t("tasks.noDueDate")}
                      value={field.value}
                      clearable
                      disabled={isPending}
                      error={!!errors.dueDate}
                      hint={errors.dueDate?.message}
                      onChange={(_, dateStr) => field.onChange(dateStr)}
                    />
                  )}
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={isPending}>
              {isPending
                ? t("common.actions.saving")
                : isEdit
                  ? t("common.actions.saveChanges")
                  : t("tasks.create")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
