"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import TextArea from "@/components/form/input/TextArea";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { useTerminateLease } from "@/features/leases/mutations";
import {
  buildTerminateLeaseSchema,
  type TerminateLeaseFormValues,
} from "@/features/leases/schemas";
import type { Lease } from "@/features/leases/types";
import { getLatestLeftDate } from "@/features/leases/utils";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";

interface TerminateLeaseModalProps {
  lease: Lease;
  onClose: () => void;
  onRecordReadings?: () => void;
}

const FORM_FIELDS: (keyof TerminateLeaseFormValues)[] = ["reason", "leftDate"];

export const TerminateLeaseModal: React.FC<TerminateLeaseModalProps> = ({
  lease,
  onClose,
  onRecordReadings,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isTerminated, setIsTerminated] = useState(false);
  const terminateLeaseMutation = useTerminateLease();
  const isPending = terminateLeaseMutation.isPending;
  const schema = useMemo(
    () => buildTerminateLeaseSchema(lease, t, formatDate),
    [lease, t, formatDate],
  );
  const {
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<TerminateLeaseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "", leftDate: getLatestLeftDate(lease) },
    mode: "all",
  });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const onSubmit = (values: TerminateLeaseFormValues) => {
    setGeneralError(null);

    terminateLeaseMutation.mutate(
      { lease, payload: values },
      {
        onSuccess: () => {
          toast.success(t("leases.terminateDialog.terminated"));
          if (onRecordReadings) setIsTerminated(true);
          else onClose();
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            FORM_FIELDS,
            setError,
            setGeneralError,
          );
        },
      },
    );
  };

  if (isTerminated) {
    return (
      <Modal
        isOpen
        onClose={onClose}
        className="m-4 max-w-[480px]"
        labelledBy="recordMoveOutPromptTitle"
      >
        <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
          <h4
            id="recordMoveOutPromptTitle"
            className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90"
          >
            {t("leases.terminateDialog.terminated")}
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("leases.terminateDialog.recordMoveOut", {
              room: lease.roomNumber,
            })}
          </p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("leases.later")}
            </Button>
            <Button type="button" onClick={onRecordReadings}>
              {t("leases.recordReadings")}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[520px]"
      closeOnBackdropClick={false}
    >
      <div className="relative w-full rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90">
          {t("leases.terminateDialog.title")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t.rich("leases.terminateDialog.hint", {
            code: lease.leaseCode,
            room: lease.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </p>

        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-gray-500 dark:text-gray-400">
          <li>{t("leases.terminateDialog.tenantsLeave")}</li>
          <li>
            {t("leases.terminateDialog.roomAvailable", {
              room: lease.roomNumber,
            })}
          </li>
          <li>{t("leases.terminateDialog.notReversible")}</li>
        </ul>

        <Form onSubmit={handleSubmit(onSubmit)} className="mt-6">
          <div className="flex flex-col gap-5">
            {generalError && (
              <p className="text-error-500 text-sm">{generalError}</p>
            )}

            <div>
              <Label htmlFor="leftDate">
                {t("leases.terminateDialog.leftDate")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="leftDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="leftDate"
                    placeholder={t("common.selectDate")}
                    value={field.value}
                    onChange={(_, dateStr) => field.onChange(dateStr)}
                    onBlur={field.onBlur}
                    disabled={isPending}
                    error={!!errors.leftDate}
                    hint={errors.leftDate?.message}
                  />
                )}
              />
            </div>

            <div>
              <Label htmlFor="reason">
                {t("common.fields.reason")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="reason"
                control={control}
                render={({ field }) => (
                  <TextArea
                    id="reason"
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
              {t("common.actions.cancel")}
            </Button>
            <Button variant="danger" disabled={isPending}>
              {isPending
                ? t("leases.terminateDialog.terminating")
                : t("leases.terminate")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
