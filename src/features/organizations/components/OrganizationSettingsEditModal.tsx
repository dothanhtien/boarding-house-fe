"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { useUpdateOrganizationSettings } from "../mutations";
import {
  OrganizationSettingsFormValues,
  buildOrganizationSettingsSchema,
} from "../schemas";
import {
  OrganizationSettings,
  UpdateOrganizationSettingsPayload,
} from "../types";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Switch from "@/components/form/switch/Switch";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { BankSelectField } from "@/features/vietqr/components/BankSelectField";
import {
  INVOICE_REMINDER_MAX_DAYS,
  INVOICE_REMINDER_MIN_DAYS,
} from "@/features/organizations/constants";
import { LATE_FEE_TYPES } from "@/features/organizations/types";

const buildDefaultValues = (
  settings: OrganizationSettings,
): OrganizationSettingsFormValues => {
  return {
    defaultBillingDay: settings.defaultBillingDay?.toString() ?? "",
    lateFeeType: settings.lateFeeType ?? "",
    lateFeeValue: settings.lateFeeValue?.toString() ?? "",
    lateFeeGraceDays: settings.lateFeeGraceDays?.toString() ?? "",
    vatRate: settings.vatRate?.toString() ?? "",
    bankAccountNumber: settings.bankAccountNumber ?? "",
    bankName: settings.bankName ?? "",
    bankAccountName: settings.bankAccountName ?? "",
    bankBin: settings.bankBin ?? "",
    autoGenerateInvoices: settings.autoGenerateInvoices ?? false,
    autoSendInvoices: settings.autoSendInvoices ?? false,
    invoiceReminderDaysBefore:
      settings.invoiceReminderDaysBefore?.toString() ?? "",
  };
};

interface OrganizationSettingsEditModalProps {
  organizationId: string;
  settings: OrganizationSettings;
  isOpen: boolean;
  onClose: () => void;
}

export const OrganizationSettingsEditModal: React.FC<
  OrganizationSettingsEditModalProps
> = ({ organizationId, settings, isOpen, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildOrganizationSettingsSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const updateSettingsMutation = useUpdateOrganizationSettings();

  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    trigger,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<OrganizationSettingsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: buildDefaultValues(settings),
    mode: "all",
  });

  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      reset(buildDefaultValues(settings));
    }
    wasOpen.current = isOpen;
  }, [isOpen, settings, reset]);

  function resetAndClose() {
    setGeneralError(null);
    setWarning(null);
    updateSettingsMutation.reset();
    reset(buildDefaultValues(settings));
    onClose();
  }

  function handleClose() {
    if (updateSettingsMutation.isPending) return;
    resetAndClose();
  }

  function onSubmit(values: OrganizationSettingsFormValues) {
    setGeneralError(null);
    setWarning(null);

    const payload: UpdateOrganizationSettingsPayload = {};
    if (dirtyFields.defaultBillingDay) {
      payload.defaultBillingDay =
        values.defaultBillingDay === ""
          ? null
          : Number(values.defaultBillingDay);
    }
    if (dirtyFields.lateFeeType) {
      payload.lateFeeType =
        values.lateFeeType === "" ? null : values.lateFeeType;
    }
    if (dirtyFields.lateFeeValue) {
      payload.lateFeeValue =
        values.lateFeeValue === "" ? null : Number(values.lateFeeValue);
    }
    if (dirtyFields.lateFeeGraceDays) {
      payload.lateFeeGraceDays =
        values.lateFeeGraceDays === "" ? null : Number(values.lateFeeGraceDays);
    }
    if (dirtyFields.vatRate) {
      payload.vatRate = values.vatRate === "" ? null : Number(values.vatRate);
    }
    if (dirtyFields.bankAccountNumber || dirtyFields.bankBin) {
      payload.bankAccountNumber = values.bankAccountNumber.trim() || null;
      payload.bankBin = values.bankBin || null;
    }
    if (dirtyFields.bankName) {
      payload.bankName = values.bankName.trim() || null;
    }
    if (dirtyFields.bankAccountName) {
      payload.bankAccountName = values.bankAccountName.trim() || null;
    }

    if (dirtyFields.autoGenerateInvoices) {
      payload.autoGenerateInvoices = values.autoGenerateInvoices;
    }
    if (dirtyFields.autoSendInvoices) {
      payload.autoSendInvoices = values.autoSendInvoices;
    }
    if (dirtyFields.invoiceReminderDaysBefore) {
      payload.invoiceReminderDaysBefore =
        values.invoiceReminderDaysBefore === ""
          ? null
          : Number(values.invoiceReminderDaysBefore);
    }

    if (Object.keys(payload).length === 0) {
      setWarning(t("common.nothingChanged"));
      return;
    }

    updateSettingsMutation.mutate(
      { id: organizationId, payload },
      {
        onSuccess: () => {
          toast.success(t("organizations.settings.updated"));
          resetAndClose();
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            [
              "defaultBillingDay",
              "lateFeeType",
              "lateFeeValue",
              "lateFeeGraceDays",
              "vatRate",
              "bankAccountNumber",
              "bankName",
              "bankAccountName",
              "bankBin",
              "autoGenerateInvoices",
              "autoSendInvoices",
              "invoiceReminderDaysBefore",
            ],
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="m-4 max-w-[720px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative flex max-h-[90vh] w-full max-w-[720px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("organizations.settings.edit")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("organizations.settings.editHint")}
        </p>

        <Form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
            {generalError && (
              <p className="text-error-500 text-sm">{generalError}</p>
            )}

            {warning && <p className="text-warning-500 text-sm">{warning}</p>}

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              <div>
                <Label htmlFor="defaultBillingDay">
                  {t("billingSettings.defaultBillingDay")}
                </Label>
                <Input
                  id="defaultBillingDay"
                  type="number"
                  min={1}
                  max={28}
                  error={!!errors.defaultBillingDay}
                  hint={errors.defaultBillingDay?.message}
                  {...register("defaultBillingDay")}
                />
              </div>
              <div>
                <Label htmlFor="vatRate">
                  {t("organizations.settings.vatRatePercent")}
                </Label>
                <Input
                  id="vatRate"
                  type="number"
                  min={0}
                  max={100}
                  step={0.01}
                  error={!!errors.vatRate}
                  hint={errors.vatRate?.message}
                  {...register("vatRate")}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-3">
              <div>
                <Label htmlFor="lateFeeType">
                  {t("billingSettings.lateFeeTypeLabel")}
                </Label>
                <Controller
                  name="lateFeeType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={LATE_FEE_TYPES.map((value) => ({
                        value,
                        label: t(`billingSettings.lateFeeType.${value}`),
                      }))}
                      placeholder={t("billingSettings.noLateFee")}
                      value={field.value}
                      error={!!errors.lateFeeType}
                      onChange={(value) => {
                        field.onChange(value);
                        if (value === "") {
                          setValue("lateFeeValue", "", {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                  )}
                />
                {errors.lateFeeType && (
                  <p className="text-error-500 mt-1.5 text-sm">
                    {errors.lateFeeType.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="lateFeeValue">
                  {t("billingSettings.lateFeeValue")}
                </Label>
                <Input
                  id="lateFeeValue"
                  type="number"
                  step={0.01}
                  error={!!errors.lateFeeValue}
                  hint={errors.lateFeeValue?.message}
                  {...register("lateFeeValue")}
                />
              </div>
              <div>
                <Label htmlFor="lateFeeGraceDays">
                  {t("billingSettings.graceDays")}
                </Label>
                <Input
                  id="lateFeeGraceDays"
                  type="number"
                  min={0}
                  error={!!errors.lateFeeGraceDays}
                  hint={errors.lateFeeGraceDays?.message}
                  {...register("lateFeeGraceDays")}
                />
              </div>
            </div>

            <div>
              <Controller
                name="autoGenerateInvoices"
                control={control}
                render={({ field }) => (
                  <Switch
                    label={t("organizations.settings.autoGenerate")}
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {t("organizations.settings.autoGenerateHint")}
              </p>
              {errors.autoGenerateInvoices && (
                <p className="text-error-500 mt-1.5 text-sm">
                  {errors.autoGenerateInvoices.message}
                </p>
              )}
            </div>

            <div>
              <Controller
                name="autoSendInvoices"
                control={control}
                render={({ field }) => (
                  <Switch
                    label={t("organizations.settings.autoSend")}
                    checked={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {t("organizations.settings.autoSendHint")}
              </p>
              {errors.autoSendInvoices && (
                <p className="text-error-500 mt-1.5 text-sm">
                  {errors.autoSendInvoices.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="invoiceReminderDaysBefore">
                {t("organizations.settings.reminderDays")}
              </Label>
              <Input
                id="invoiceReminderDaysBefore"
                type="number"
                min={INVOICE_REMINDER_MIN_DAYS}
                max={INVOICE_REMINDER_MAX_DAYS}
                error={!!errors.invoiceReminderDaysBefore}
                hint={
                  errors.invoiceReminderDaysBefore?.message ??
                  t("organizations.settings.reminderDaysHint", {
                    min: INVOICE_REMINDER_MIN_DAYS,
                    max: INVOICE_REMINDER_MAX_DAYS,
                  })
                }
                {...register("invoiceReminderDaysBefore")}
              />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-400">
                {t.rich("organizations.settings.bankAccount", {
                  hint: (chunks) => (
                    <span className="ml-1 font-normal text-gray-500">
                      {chunks}
                    </span>
                  ),
                })}
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
                <div>
                  <Label htmlFor="bankBin">
                    {t("organizations.settings.bank")}
                  </Label>
                  <Controller
                    name="bankBin"
                    control={control}
                    render={({ field }) => (
                      <BankSelectField
                        id="bankBin"
                        value={field.value}
                        onChange={(bin) => {
                          setValue("bankBin", bin, {
                            shouldDirty: true,
                            shouldValidate: true,
                          });
                          trigger("bankAccountNumber");
                        }}
                        error={!!errors.bankBin}
                      />
                    )}
                  />
                  {errors.bankBin && (
                    <p className="text-error-500 mt-1.5 text-sm">
                      {errors.bankBin.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="bankAccountNumber">
                    {t("organizations.settings.accountNumber")}
                  </Label>
                  <Input
                    id="bankAccountNumber"
                    type="text"
                    error={!!errors.bankAccountNumber}
                    hint={errors.bankAccountNumber?.message}
                    {...register("bankAccountNumber")}
                  />
                </div>
                <div>
                  <Label htmlFor="bankAccountName">
                    {t("organizations.settings.accountHolder")}
                  </Label>
                  <Input
                    id="bankAccountName"
                    type="text"
                    placeholder="NGUYEN VAN A"
                    error={!!errors.bankAccountName}
                    hint={
                      errors.bankAccountName?.message ??
                      t("organizations.settings.accountHolderHint")
                    }
                    {...register("bankAccountName")}
                  />
                </div>
                <div>
                  <Label htmlFor="bankName">
                    {t("organizations.settings.bankNameBranch")}
                  </Label>
                  <Input
                    id="bankName"
                    type="text"
                    error={!!errors.bankName}
                    hint={errors.bankName?.message}
                    {...register("bankName")}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={updateSettingsMutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={updateSettingsMutation.isPending}>
              {updateSettingsMutation.isPending
                ? t("common.actions.saving")
                : t("organizations.settings.save")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
