"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import dayjs from "dayjs";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Form from "@/components/form/Form";
import Input from "@/components/form/input/InputField";
import Radio from "@/components/form/input/Radio";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { HttpStatus } from "@/enums/httpStatus";
import { useCompleteDepositReturn } from "@/features/deposit-returns/mutations";
import {
  buildCompleteDepositReturnSchema,
  type CompleteDepositReturnFormValues,
} from "@/features/deposit-returns/schemas";
import type { DepositReturnDetail } from "@/features/deposit-returns/types";
import {
  getAmountToReturn,
  toCompleteDepositReturnPayload,
} from "@/features/deposit-returns/utils";
import {
  PaymentMethod,
  RECORDABLE_PAYMENT_METHODS,
} from "@/features/payments/constants";
import type { ApiError } from "@/lib/axios";
import { formatCurrency } from "@/utils/currency";
import { DateFormat } from "@/utils/date";
import { applyApiFormErrors } from "@/utils/formErrors";
import { DepositReturnWarnings } from "./DepositReturnWarnings";

interface CompleteDepositReturnModalProps {
  depositReturn: DepositReturnDetail;
  onClose: () => void;
}

const FORM_FIELDS: (keyof CompleteDepositReturnFormValues)[] = [
  "method",
  "transactionReference",
];

export const CompleteDepositReturnModal: React.FC<
  CompleteDepositReturnModalProps
> = ({ depositReturn, onClose }) => {
  const localizeApiError = useLocalizeApiError();
  const t = useTranslations();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [pendingValues, setPendingValues] =
    useState<CompleteDepositReturnFormValues | null>(null);
  const completeMutation = useCompleteDepositReturn();
  const isPending = completeMutation.isPending;

  const amountToReturn = getAmountToReturn(depositReturn);
  const isPaidOut = amountToReturn > 0;
  const today = dayjs().format(DateFormat.Date);
  const schema = useMemo(
    () => buildCompleteDepositReturnSchema(amountToReturn, today, t),
    [amountToReturn, today, t],
  );
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CompleteDepositReturnFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      method: isPaidOut ? PaymentMethod.Cash : "",
      returnedOn: today,
      transactionReference: "",
    },
    mode: "all",
  });
  const method = useWatch({ control, name: "method" });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleMethodChange = (next: string) => {
    setValue("method", next as CompleteDepositReturnFormValues["method"], {
      shouldValidate: true,
    });
    if (next !== PaymentMethod.BankTransfer)
      setValue("transactionReference", "", { shouldValidate: true });
  };

  const handleConfirm = () => {
    if (!pendingValues) return;
    setGeneralError(null);

    completeMutation.mutate(
      {
        depositReturn,
        payload: toCompleteDepositReturnPayload(depositReturn, pendingValues),
      },
      {
        onSuccess: () => {
          toast.success(
            isPaidOut
              ? t("depositReturns.complete.doneAmount", {
                  amount: formatCurrency(amountToReturn),
                })
              : t("depositReturns.complete.done"),
          );
          onClose();
        },
        onError: (error: ApiError) => {
          if (error.status === HttpStatus.Conflict) {
            toast.error(localizeApiError(error).message);
            onClose();
            return;
          }
          setPendingValues(null);
          if (error.status === HttpStatus.Forbidden) {
            setGeneralError(t("depositReturns.complete.noPermission"));
            return;
          }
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

  return (
    <Modal
      isOpen
      labelledBy="completeDepositReturnTitle"
      onClose={handleClose}
      className="m-4 max-w-[560px]"
      closeOnBackdropClick={false}
    >
      <div className="relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="completeDepositReturnTitle"
          className="mb-2 text-xl font-semibold text-gray-800 dark:text-white/90"
        >
          {t("depositReturns.complete.title")}
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t.rich("depositReturns.leaseAndRoom", {
            code: depositReturn.leaseCode,
            room: depositReturn.roomNumber,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </p>

        <div className="mt-5 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("depositReturns.complete.amount")}
          </p>
          <p className="mt-1 text-2xl font-medium text-gray-800 tabular-nums dark:text-white/90">
            {formatCurrency(amountToReturn)}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {t("depositReturns.complete.breakdown", {
              collected: formatCurrency(depositReturn.depositOriginal),
              deducted: formatCurrency(depositReturn.deductionAmount),
            })}
          </p>
        </div>

        <div className="mt-5">
          <DepositReturnWarnings detail={depositReturn} />
        </div>

        {pendingValues ? (
          <div className="mt-6">
            {generalError && (
              <p role="alert" className="text-error-500 mb-3 text-sm">
                {generalError}
              </p>
            )}
            <p className="text-sm text-gray-800 dark:text-white/90">
              {isPaidOut
                ? t("depositReturns.complete.recordsPaidOut", {
                    amount: formatCurrency(amountToReturn),
                    method: t(
                      `payments.method.${pendingValues.method || PaymentMethod.Cash}`,
                    ),
                  })
                : t("depositReturns.complete.closesUnpaid")}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setPendingValues(null)}
              >
                {t("common.actions.back")}
              </Button>
              <Button
                type="button"
                disabled={isPending}
                onClick={handleConfirm}
              >
                {isPending
                  ? t("depositReturns.complete.completing")
                  : t("common.actions.confirm")}
              </Button>
            </div>
          </div>
        ) : (
          <Form
            onSubmit={handleSubmit((values) => {
              setGeneralError(null);
              setPendingValues(values);
            })}
            className="mt-6"
          >
            <div className="flex flex-col gap-5">
              {generalError && (
                <p role="alert" className="text-error-500 text-sm">
                  {generalError}
                </p>
              )}

              {isPaidOut ? (
                <div>
                  <Label>{t("payments.methodLabel")}</Label>
                  <div className="flex flex-wrap gap-6">
                    {RECORDABLE_PAYMENT_METHODS.map((value) => (
                      <Radio
                        key={value}
                        id={`depositReturnMethod-${value}`}
                        name="depositReturnMethod"
                        value={value}
                        label={t(`payments.method.${value}`)}
                        checked={method === value}
                        onChange={handleMethodChange}
                      />
                    ))}
                  </div>
                  {errors.method && (
                    <p className="text-error-500 mt-1.5 text-xs">
                      {errors.method.message}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t("depositReturns.complete.allDeducted")}
                </p>
              )}

              {method === PaymentMethod.BankTransfer && (
                <div>
                  <Label htmlFor="depositReturnReference">
                    {t("payments.form.transactionReference")}
                  </Label>
                  <Input
                    id="depositReturnReference"
                    placeholder={t("payments.form.transactionId")}
                    error={!!errors.transactionReference}
                    hint={errors.transactionReference?.message}
                    {...register("transactionReference")}
                  />
                </div>
              )}

              <div>
                <Label htmlFor="returnedOn">
                  {t("depositReturns.returnedOn")}{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="returnedOn"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      id="returnedOn"
                      placeholder={t("common.selectDate")}
                      value={field.value}
                      maxDate={today}
                      onChange={(_, dateStr) => field.onChange(dateStr)}
                      onBlur={field.onBlur}
                      error={!!errors.returnedOn}
                      hint={errors.returnedOn?.message}
                    />
                  )}
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button type="button" variant="outline" onClick={handleClose}>
                {t("common.actions.cancel")}
              </Button>
              <Button>{t("depositReturns.complete.submit")}</Button>
            </div>
          </Form>
        )}
      </div>
    </Modal>
  );
};
