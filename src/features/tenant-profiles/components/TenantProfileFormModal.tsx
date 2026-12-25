"use client";

import React, { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { UseMutationResult } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import DatePicker from "@/components/form/DatePicker";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Gender, IdentityType } from "@/features/tenant-profiles/constants";
import {
  TENANT_PROFILE_FORM_FIELDS,
  type TenantProfileFormValues,
  buildTenantProfilePatch,
  buildTenantProfileSchema,
  toTenantProfileFormValues,
} from "@/features/tenant-profiles/schemas";
import type {
  TenantProfile,
  UpdateTenantProfilePayload,
} from "@/features/tenant-profiles/types";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";

interface TenantProfileFormModalProps {
  profile: TenantProfile | null;
  description: string;
  mutation: UseMutationResult<
    TenantProfile,
    ApiError,
    UpdateTenantProfilePayload
  >;
  onClose: () => void;
}

export const TenantProfileFormModal: React.FC<TenantProfileFormModalProps> = ({
  profile,
  description,
  mutation,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildTenantProfileSchema);
  const [original] = useState(profile);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<TenantProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toTenantProfileFormValues(original),
    mode: "all",
  });

  const identityNumber = useWatch({ control, name: "identityNumber" });
  const hasIdentityNumber = !!identityNumber?.trim();

  const handleClose = () => {
    if (mutation.isPending) return;
    onClose();
  };

  const onSubmit = (values: TenantProfileFormValues) => {
    setGeneralError(null);
    const payload = buildTenantProfilePatch(original, values);

    if (Object.keys(payload).length === 0) {
      setGeneralError(
        original
          ? t("tenantProfiles.nothingChanged")
          : t("tenantProfiles.nothingFilled"),
      );
      return;
    }

    mutation.mutate(payload, {
      onSuccess: () => {
        toast.success(t("tenantProfiles.saved"));
        onClose();
      },
      onError: (error) =>
        applyApiFormErrors(
          localizeApiError(error),
          [...TENANT_PROFILE_FORM_FIELDS],
          setError,
          setGeneralError,
        ),
    });
  };

  const renderDate = (
    name: "identityIssuedDate" | "identityExpiryDate" | "dateOfBirth",
    id: string,
    disabled = false,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <DatePicker
          id={id}
          placeholder={t("tenantProfiles.selectDate")}
          value={field.value}
          clearable
          disabled={disabled}
          onChange={(_, dateStr) => field.onChange(dateStr)}
          onBlur={field.onBlur}
          error={!!errors[name]}
          hint={errors[name]?.message}
        />
      )}
    />
  );

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[720px]"
      closeOnBackdropClick={false}
      labelledBy="tenant-profile-form-title"
    >
      <div className="no-scrollbar relative flex max-h-[90vh] w-full max-w-[720px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4
          id="tenant-profile-form-title"
          className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90"
        >
          {profile
            ? t("tenantProfiles.editTitle")
            : t("tenantProfiles.addTitle")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
        <Form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-1">
            {generalError && (
              <p className="text-error-500 text-sm" role="alert">
                {generalError}
              </p>
            )}

            <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("tenantProfiles.sections.identity")}
              </legend>
              <div>
                <Label htmlFor="identityType">
                  {t("tenantProfiles.labels.identityType")}
                </Label>
                <Controller
                  control={control}
                  name="identityType"
                  render={({ field }) => (
                    <Select
                      id="identityType"
                      options={Object.values(IdentityType).map((value) => ({
                        value,
                        label: t(`tenantProfiles.identityType.${value}`),
                      }))}
                      placeholder={t("tenantProfiles.none")}
                      value={field.value}
                      onChange={field.onChange}
                      error={!!errors.identityType}
                    />
                  )}
                />
                {errors.identityType && (
                  <p className="text-error-500 mt-1.5 text-xs">
                    {errors.identityType.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="identityNumber">
                  {t("tenantProfiles.labels.identityNumber")}
                </Label>
                <Input
                  id="identityNumber"
                  error={!!errors.identityNumber}
                  hint={errors.identityNumber?.message}
                  {...register("identityNumber", {
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      if (e.target.value.trim()) return;
                      setValue("identityIssuedDate", "");
                      setValue("identityExpiryDate", "");
                      setValue("identityIssuedPlace", "");
                      clearErrors([
                        "identityIssuedDate",
                        "identityExpiryDate",
                        "identityIssuedPlace",
                      ]);
                    },
                  })}
                />
              </div>
              <div>
                <Label htmlFor="identityIssuedDate">
                  {t("tenantProfiles.labels.identityIssuedDate")}
                </Label>
                {renderDate(
                  "identityIssuedDate",
                  "identityIssuedDate",
                  !hasIdentityNumber,
                )}
              </div>
              <div>
                <Label htmlFor="identityExpiryDate">
                  {t("tenantProfiles.labels.identityExpiryDate")}
                </Label>
                {renderDate(
                  "identityExpiryDate",
                  "identityExpiryDate",
                  !hasIdentityNumber,
                )}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="identityIssuedPlace">
                  {t("tenantProfiles.labels.identityIssuedPlace")}
                </Label>
                <Input
                  id="identityIssuedPlace"
                  disabled={!hasIdentityNumber}
                  error={!!errors.identityIssuedPlace}
                  hint={errors.identityIssuedPlace?.message}
                  {...register("identityIssuedPlace")}
                />
              </div>
            </fieldset>

            <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("tenantProfiles.sections.personal")}
              </legend>
              <div>
                <Label htmlFor="dateOfBirth">
                  {t("tenantProfiles.labels.dateOfBirth")}
                </Label>
                {renderDate("dateOfBirth", "dateOfBirth")}
              </div>
              <div>
                <Label htmlFor="gender">
                  {t("tenantProfiles.labels.gender")}
                </Label>
                <Controller
                  control={control}
                  name="gender"
                  render={({ field }) => (
                    <Select
                      id="gender"
                      options={Object.values(Gender).map((value) => ({
                        value,
                        label: t(`tenantProfiles.gender.${value}`),
                      }))}
                      placeholder={t("tenantProfiles.notSpecified")}
                      value={field.value}
                      onChange={field.onChange}
                      error={!!errors.gender}
                    />
                  )}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="permanentAddress">
                  {t("tenantProfiles.labels.permanentAddress")}
                </Label>
                <Input
                  id="permanentAddress"
                  error={!!errors.permanentAddress}
                  hint={errors.permanentAddress?.message}
                  {...register("permanentAddress")}
                />
              </div>
            </fieldset>

            <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                {t("tenantProfiles.sections.emergencyContact")}
              </legend>
              <div>
                <Label htmlFor="emergencyContactName">
                  {t("tenantProfiles.labels.emergencyContactName")}
                </Label>
                <Input
                  id="emergencyContactName"
                  error={!!errors.emergencyContactName}
                  hint={errors.emergencyContactName?.message}
                  {...register("emergencyContactName")}
                />
              </div>
              <div>
                <Label htmlFor="emergencyContactPhone">
                  {t("tenantProfiles.labels.emergencyContactPhone")}
                </Label>
                <Input
                  id="emergencyContactPhone"
                  type="tel"
                  error={!!errors.emergencyContactPhone}
                  hint={errors.emergencyContactPhone?.message}
                  {...register("emergencyContactPhone")}
                />
              </div>
            </fieldset>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={mutation.isPending}>
              {mutation.isPending
                ? t("common.actions.saving")
                : t("common.actions.save")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
