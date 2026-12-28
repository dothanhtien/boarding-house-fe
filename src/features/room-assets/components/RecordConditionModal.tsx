"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import TextArea from "@/components/form/input/TextArea";
import { Select } from "@/components/form/Select";
import { ImageFilesInput } from "@/components/form/ImageFilesInput";
import Button from "@/components/ui/button/Button";
import {
  MEDIA_ALLOWED_IMAGE_MIME_TYPES,
  MEDIA_MAX_FILE_SIZE_BYTES,
  MEDIA_MAX_FILES_PER_REQUEST,
} from "@/config/media";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { ASSET_CONDITIONS } from "@/features/room-assets/constants";
import { useCreateRoomAssetConditionHistory } from "@/features/room-assets/mutations";
import {
  buildRecordConditionSchema,
  type RecordConditionFormInput,
  type RecordConditionFormValues,
} from "@/features/room-assets/schemas";
import type { AssetCondition, RoomAsset } from "@/features/room-assets/types";
import { formatSavingLabel } from "@/features/room-assets/utils";

interface RecordConditionModalProps {
  asset: RoomAsset;
  onClose: () => void;
}

const DEFAULT_VALUES: RecordConditionFormInput = {
  newCondition: "",
  note: "",
  files: [],
};

export const RecordConditionModal: React.FC<RecordConditionModalProps> = ({
  asset,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildRecordConditionSchema);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const createHistoryMutation = useCreateRoomAssetConditionHistory();
  const {
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<RecordConditionFormInput, unknown, RecordConditionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    mode: "all",
  });

  function handleClose() {
    if (createHistoryMutation.isPending) return;
    onClose();
  }

  function onSubmit(values: RecordConditionFormValues) {
    setGeneralError(null);
    setUploadProgress(null);

    createHistoryMutation.mutate(
      {
        roomId: asset.roomId,
        assetId: asset.id,
        onUploadProgress:
          values.files.length > 0 ? setUploadProgress : undefined,
        payload: {
          // The schema rejects "", so this is always a real condition here.
          newCondition: values.newCondition as AssetCondition,
          note: values.note.trim() || null,
          files: values.files,
        },
      },
      {
        onSuccess: () => {
          toast.success(t("roomAssets.record.recorded"));
          onClose();
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            Object.keys(DEFAULT_VALUES) as (keyof RecordConditionFormInput)[],
            setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      className="m-4 max-w-[600px]"
      closeOnBackdropClick={false}
    >
      <div className="no-scrollbar relative flex max-h-[90vh] w-full flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("roomAssets.record.title")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t.rich("roomAssets.record.hint", {
            name: asset.name,
            b: (chunks) => (
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {chunks}
              </span>
            ),
          })}
        </p>

        <Form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
            {generalError && (
              <p className="text-error-500 text-sm">{generalError}</p>
            )}

            <div>
              <Label htmlFor="newCondition">
                {t("roomAssets.conditionLabel")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="newCondition"
                control={control}
                render={({ field }) => (
                  <Select
                    id="newCondition"
                    options={ASSET_CONDITIONS.map((value) => ({
                      value,
                      label: t(`roomAssets.condition.${value}`),
                    }))}
                    placeholder={t("roomAssets.record.select")}
                    value={field.value}
                    error={!!errors.newCondition}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.newCondition && (
                <p className="text-error-500 mt-1.5 text-sm">
                  {errors.newCondition.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="note">{t("common.fields.note")}</Label>
              <Controller
                name="note"
                control={control}
                render={({ field }) => (
                  <TextArea
                    id="note"
                    value={field.value}
                    onChange={field.onChange}
                    error={!!errors.note}
                    hint={errors.note?.message}
                  />
                )}
              />
            </div>

            <div>
              <Label htmlFor="files">{t("roomAssets.record.photos")}</Label>
              <Controller
                name="files"
                control={control}
                render={({ field }) => (
                  <ImageFilesInput
                    id="files"
                    value={field.value}
                    onChange={field.onChange}
                    accept={MEDIA_ALLOWED_IMAGE_MIME_TYPES}
                    maxFiles={MEDIA_MAX_FILES_PER_REQUEST}
                    maxSizeBytes={MEDIA_MAX_FILE_SIZE_BYTES}
                    disabled={createHistoryMutation.isPending}
                    error={!!errors.files}
                    hint={errors.files?.message}
                  />
                )}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={createHistoryMutation.isPending}
              onClick={handleClose}
            >
              {t("common.actions.cancel")}
            </Button>
            <Button disabled={createHistoryMutation.isPending}>
              {createHistoryMutation.isPending
                ? formatSavingLabel(
                    t("common.actions.saving"),
                    uploadProgress,
                    t,
                  )
                : t("roomAssets.recordCondition")}
            </Button>
          </div>
        </Form>
      </div>
    </Modal>
  );
};
