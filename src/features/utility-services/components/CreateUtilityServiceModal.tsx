"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { type AppTranslator, useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Form from "@/components/form/Form";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { LeaseStatus } from "@/features/leases/constants";
import { useLeases } from "@/features/leases/queries";
import type { UtilityServicePreset } from "@/features/utility-services/constants";
import { useCreateUtilityService } from "@/features/utility-services/mutations";
import {
  buildCreateUtilityServiceSchema,
  type CreateUtilityServiceFormValues,
} from "@/features/utility-services/schemas";
import {
  getDefaultsForType,
  isDuplicateNameError,
} from "@/features/utility-services/utils";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { UtilityServiceFormFields } from "./UtilityServiceFormFields";

interface CreateUtilityServiceModalProps {
  propertyId: string;
  preset?: UtilityServicePreset;
  onClose: () => void;
}

const buildDefaultValues = (
  t: AppTranslator,
  preset?: UtilityServicePreset,
): CreateUtilityServiceFormValues => ({
  name: preset ? t(`utilityServices.type.${preset.type}`) : "",
  type: preset?.type ?? "",
  billingMethod: "",
  unit: "",
  defaultUnitPrice: "",
  ...(preset && getDefaultsForType(preset.type, t)),
});

const FORM_FIELDS: (keyof CreateUtilityServiceFormValues)[] = [
  "name",
  "type",
  "billingMethod",
  "unit",
  "defaultUnitPrice",
];

export const CreateUtilityServiceModal: React.FC<
  CreateUtilityServiceModalProps
> = ({ propertyId, preset, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildCreateUtilityServiceSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const { data: activeLeases } = useLeases({
    propertyId,
    status: LeaseStatus.Active,
    pageSize: 1,
  });
  const { data: draftLeases } = useLeases({
    propertyId,
    status: LeaseStatus.Draft,
    pageSize: 1,
  });
  const hasOpenLeases =
    (activeLeases?.totalItems ?? 0) + (draftLeases?.totalItems ?? 0) > 0;
  const createMutation = useCreateUtilityService();
  const isPending = createMutation.isPending;
  const form = useForm<CreateUtilityServiceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: buildDefaultValues(t, preset),
    mode: "all",
  });

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const onSubmit = (values: CreateUtilityServiceFormValues) => {
    if (values.type === "" || values.billingMethod === "") return;
    setGeneralError(null);

    createMutation.mutate(
      {
        propertyId,
        name: values.name.trim(),
        type: values.type,
        billingMethod: values.billingMethod,
        unit: values.unit.trim(),
        defaultUnitPrice: Number(values.defaultUnitPrice),
      },
      {
        onSuccess: () => {
          toast.success(
            t("utilityServices.added"),
            hasOpenLeases
              ? {
                  description: t("utilityServices.addedHint"),
                }
              : undefined,
          );
          onClose();
        },
        onError: (error: ApiError) => {
          if (isDuplicateNameError(error)) {
            form.setError("name", {
              message: t("utilityServices.duplicateName"),
            });
            return;
          }
          applyApiFormErrors(
            localizeApiError(error),
            FORM_FIELDS,
            form.setError,
            setGeneralError,
          );
        },
      },
    );
  };

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[640px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative flex max-h-[90vh] w-full max-w-[640px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("utilityServices.addTitle")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t("utilityServices.addHint")}
        </p>

        <FormProvider {...form}>
          <Form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
              {generalError && (
                <p className="text-error-500 text-sm">{generalError}</p>
              )}

              <UtilityServiceFormFields />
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
                  ? t("common.actions.adding")
                  : t("utilityServices.add")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </div>
    </Modal>
  );
};
