"use client";

import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useCancelTask } from "@/features/tasks/mutations";
import {
  cancelTaskSchema,
  type CancelTaskFormValues,
} from "@/features/tasks/schemas";
import type { TaskDetail } from "@/features/tasks/types";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";

interface CancelTaskModalProps {
  task: TaskDetail;
  onClose: () => void;
}

const FORM_FIELDS: (keyof CancelTaskFormValues)[] = ["reason"];

export const CancelTaskModal: React.FC<CancelTaskModalProps> = ({
  task,
  onClose,
}) => {
  const [generalError, setGeneralError] = useState<string | null>(null);
  const cancelTaskMutation = useCancelTask();
  const isPending = cancelTaskMutation.isPending;
  const {
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<CancelTaskFormValues>({
    resolver: zodResolver(cancelTaskSchema),
    defaultValues: { reason: "" },
    mode: "all",
  });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const onSubmit = (values: CancelTaskFormValues) => {
    setGeneralError(null);
    cancelTaskMutation.mutate(
      { id: task.id, payload: { reason: values.reason.trim() } },
      {
        onSuccess: () => {
          toast.success("Task cancelled");
          onClose();
        },
        onError: (error: ApiError) =>
          applyApiFormErrors(error, FORM_FIELDS, setError, setGeneralError),
      },
    );
  };

  return (
    <Modal
      isOpen
      labelledBy="cancelTaskTitle"
      onClose={handleClose}
      className="m-4 max-w-[480px]"
      closeOnBackdropClick={false}
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="cancelTaskTitle"
          className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          Cancel task
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <span className="font-medium text-gray-800 dark:text-white/90">
            {task.title}
          </span>{" "}
          will be closed without being done.
        </p>

        <Form onSubmit={handleSubmit(onSubmit)} className="mt-6">
          <div className="flex flex-col gap-5">
            {generalError && (
              <p role="alert" className="text-error-500 text-sm">
                {generalError}
              </p>
            )}
            <div>
              <Label htmlFor="cancelTaskReason">
                Reason <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="reason"
                control={control}
                render={({ field }) => (
                  <TextArea
                    id="cancelTaskReason"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    error={!!errors.reason}
                    hint={errors.reason?.message}
                  />
                )}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={handleClose}
            >
              Keep task
            </Button>
            <Button variant="danger" disabled={isPending}>
              {isPending ? "Cancelling..." : "Cancel task"}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
