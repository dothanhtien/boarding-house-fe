"use client";

import React, { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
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
  const isEditing = !!depositReturn;
  const [generalError, setGeneralError] = useState<string | null>(null);
  const createMutation = useCreateDepositReturn();
  const updateMutation = useUpdateDepositReturn();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const schema = useMemo(
    () => buildDepositReturnFormSchema(depositReturn?.depositOriginal),
    [depositReturn?.depositOriginal],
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
    applyApiFormErrors(error, FORM_FIELDS, setError, setGeneralError);

  const onSubmit = (values: DepositReturnFormValues) => {
    setGeneralError(null);

    if (!depositReturn) {
      createMutation.mutate(
        { leaseId: lease.id, payload: toCreateDepositReturnPayload(values) },
        {
          onSuccess: () => {
            toast.success("Deposit return started");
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
          toast.success("Deposit return updated");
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
          {isEditing ? "Edit deposit return" : "Start deposit return"}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Lease{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {lease.leaseCode}
          </span>{" "}
          · Room {lease.roomNumber}
        </p>

        <div className="mt-5 rounded-lg border border-gray-200 p-4 text-sm dark:border-gray-800">
          <p className="text-gray-500 dark:text-gray-400">Deposit collected</p>
          {depositReturn ? (
            <p className="mt-1 text-lg font-medium text-gray-800 tabular-nums dark:text-white/90">
              {formatCurrency(depositReturn.depositOriginal)}
            </p>
          ) : (
            <p className="mt-1 text-gray-800 dark:text-white/90">
              Calculated from paid deposit invoices when you save. Agreed
              deposit: {formatCurrency(lease.depositAmount)}.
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
                Deduction <span className="text-red-500">*</span>
              </Label>
              <Input
                id="deductionAmount"
                inputMode="decimal"
                disabled={isPending}
                error={!!errors.deductionAmount}
                hint={
                  errors.deductionAmount?.message ??
                  "Damage, unpaid bills… Use 0 to return the whole deposit."
                }
                {...register("deductionAmount")}
              />
            </div>

            <div>
              <Label htmlFor="deductionReason">Deduction reason</Label>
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
                      "Required when something is deducted."
                    }
                  />
                )}
              />
            </div>

            <div>
              <Label htmlFor="depositReturnNote">Note</Label>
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
              Cancel
            </Button>
            <Button disabled={isPending}>
              {isPending
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Start deposit return"}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
