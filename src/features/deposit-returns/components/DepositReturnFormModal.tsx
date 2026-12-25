"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Form from "@/components/form/Form";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import {
  useCreateDepositReturn,
  useUpdateDepositReturn,
} from "@/features/deposit-returns/mutations";
import {
  buildDepositReturnFormSchema,
  type DepositReturnFormValues,
} from "@/features/deposit-returns/schemas";
import type { DepositReturn } from "@/features/deposit-returns/types";
import {
  toCreateDepositReturnPayload,
  toDepositReturnFormValues,
  toUpdateDepositReturnPayload,
} from "@/features/deposit-returns/utils";
import type { Lease } from "@/features/leases/types";
import type { ApiError } from "@/lib/axios";
import { formatCurrency } from "@/utils/currency";
import { applyApiFormErrors } from "@/utils/formErrors";

interface DepositReturnFormModalProps {
  lease: Lease;
  depositReturn?: DepositReturn;
  defaultValues?: Partial<DepositReturnFormValues>;
  onClose: () => void;
}

const FORM_FIELDS: (keyof DepositReturnFormValues)[] = [
  "deductionAmount",
  "deductionReason",
  "note",
];

export const DepositReturnFormModal: React.FC<DepositReturnFormModalProps> = ({
  lease,
  depositReturn,
  defaultValues,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();

  const isEditing = !!depositReturn;
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createMutation = useCreateDepositReturn();
  const updateMutation = useUpdateDepositReturn();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const schema = useMemo(
    () => buildDepositReturnFormSchema(t, depositReturn?.depositOriginal),
    [depositReturn?.depositOriginal, t],
  );
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DepositReturnFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...toDepositReturnFormValues(depositReturn),
      ...defaultValues,
    },
    mode: "all",
  });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleError = (error: ApiError) =>
    applyApiFormErrors(
      localizeApiError(error),
      FORM_FIELDS,
      setError,
      setGeneralError,
    );

  const onSubmit = (values: DepositReturnFormValues) => {
    setGeneralError(null);

    if (!depositReturn) {
      createMutation.mutate(
        { leaseId: lease.id, payload: toCreateDepositReturnPayload(values) },
        {
          onSuccess: () => {
            toast.success(t("depositReturns.form.started"));
            onClose();
          },
          onError: handleError,
        },
      );
      return;
    }

    const payload = toUpdateDepositReturnPayload(depositReturn, values);
    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }
    updateMutation.mutate(
      { depositReturn, payload },
      {
        onSuccess: () => {
          toast.success(t("depositReturns.form.updated"));
          onClose();
        },
        onError: handleError,
      },
    );
  };

  return (
    <Modal
      isOpen
      labelledBy="depositReturnFormTitle"
      onClose={handleClose}
      className="m-4 max-w-[560px]"
      closeOnBackdropClick={false}
    >
      <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="depositReturnFormTitle"
          className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {isEditing
            ? t("depositReturns.form.editTitle")
            : t("depositReturns.start")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t.rich("depositReturns.leaseAndRoom", {
            code: lease.leaseCode,
            room: lease.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </p>

        <div className="mt-5 rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">
            {t("depositReturns.collected")}
          </p>
          {depositReturn ? (
            <p className="mt-1 text-lg font-medium text-gray-800 tabular-nums dark:text-white/90">
              {formatCurrency(depositReturn.depositOriginal)}
            </p>
          ) : (
            <p className="mt-1 text-gray-800 dark:text-white/90">
              {t("depositReturns.form.calculatedHint", {
                amount: formatCurrency(lease.depositAmount),
              })}
            </p>
          )}
        </div>

        <Form onSubmit={handleSubmit(onSubmit)} className="mt-6">
          <div className="flex flex-col gap-5">
            {generalError && (
              <p role="alert" className="text-error-500 text-sm">
                {generalError}
              </p>
            )}

            <div>
              <Label htmlFor="deductionAmount">
                {t("depositReturns.deduction")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="deductionAmount"
                inputMode="decimal"
                disabled={isPending}
                error={!!errors.deductionAmount}
                hint={
                  errors.deductionAmount?.message ??
                  t("depositReturns.form.deductionHint")
                }
                {...register("deductionAmount")}
              />
            </div>

            <div>
              <Label htmlFor="deductionReason">
                {t("depositReturns.form.deductionReason")}
              </Label>
              <Controller
                name="deductionReason"
                control={control}
                render={({ field }) => (
                  <TextArea
                    id="deductionReason"
                    rows={2}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    error={!!errors.deductionReason}
                    hint={
                      errors.deductionReason?.message ??
                      t("depositReturns.form.reasonHint")
                    }
                  />
                )}
              />
            </div>

            <div>
              <Label htmlFor="depositReturnNote">
                {t("common.fields.note")}
              </Label>
              <Controller
                name="note"
                control={control}
                render={({ field }) => (
                  <TextArea
                    id="depositReturnNote"
                    rows={2}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    error={!!errors.note}
                    hint={errors.note?.message}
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
            <Button disabled={isPending}>
              {isPending
                ? t("common.actions.saving")
                : isEditing
                  ? t("common.actions.saveChanges")
                  : t("depositReturns.start")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
