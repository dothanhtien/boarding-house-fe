"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { Modal } from "@/components/ui/modal";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import {
  ASSET_CONDITIONS,
  SPLIT_DEFAULT_CONDITION,
} from "@/features/room-assets/constants";
import { useSplitRoomAsset } from "@/features/room-assets/mutations";
import {
  buildSplitRoomAssetSchema,
  type SplitRoomAssetFormValues,
} from "@/features/room-assets/schemas";
import type { RoomAsset } from "@/features/room-assets/types";

interface SplitRoomAssetModalProps {
  asset: RoomAsset;
  onClose: () => void;
}

export const SplitRoomAssetModal: React.FC<SplitRoomAssetModalProps> = ({
  asset,
  onClose,
}) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const splitRoomAssetMutation = useSplitRoomAsset();
  const schema = useMemo(
    () => buildSplitRoomAssetSchema(asset.quantity, asset.condition, t),
    [asset.quantity, asset.condition, t],
  );
  const defaultValues: SplitRoomAssetFormValues = {
    quantity: "1",
    newCondition: SPLIT_DEFAULT_CONDITION[asset.condition],
    note: "",
  };
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<SplitRoomAssetFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "all",
  });

  function handleClose() {
    if (splitRoomAssetMutation.isPending) return;
    onClose();
  }

  function onSubmit(values: SplitRoomAssetFormValues) {
    setGeneralError(null);

    splitRoomAssetMutation.mutate(
      {
        roomId: asset.roomId,
        assetId: asset.id,
        payload: {
          quantity: Number(values.quantity),
          newCondition: values.newCondition,
          note: values.note.trim() || null,
        },
      },
      {
        onSuccess: ({ split }) => {
          toast.success(
            t("roomAssets.split.done", {
              quantity: split.quantity,
              name: asset.name,
            }),
          );
          onClose();
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            Object.keys(defaultValues) as (keyof SplitRoomAssetFormValues)[],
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
      className="m-4 max-w-[520px]"
      closeOnBackdropClick={false}
    >
      <div className="relative flex max-h-[90vh] w-full flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {t("roomAssets.split.title")}
        </h4>
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {t.rich("roomAssets.split.hint", {
            quantity: asset.quantity,
            name: asset.name,
            b: (chunks) => (
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {chunks}
              </span>
            ),
          })}
        </p>

        {asset.quantity < 2 ? (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {t("roomAssets.split.single")}
            </p>
            <div className="mt-6 flex justify-end">
              <Button type="button" variant="outline" onClick={handleClose}>
                {t("common.actions.close")}
              </Button>
            </div>
          </>
        ) : (
          <Form
            onSubmit={handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
              {generalError && (
                <p className="text-error-500 text-sm">{generalError}</p>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="quantity">
                    {t("roomAssets.split.quantity")}{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    max={asset.quantity - 1}
                    error={!!errors.quantity}
                    hint={
                      errors.quantity?.message ?? `1 – ${asset.quantity - 1}`
                    }
                    {...register("quantity")}
                  />
                </div>
                <div>
                  <Label htmlFor="newCondition">
                    {t("roomAssets.split.newCondition")}{" "}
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
                        })).filter(
                          (option) => option.value !== asset.condition,
                        )}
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
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={splitRoomAssetMutation.isPending}
                onClick={handleClose}
              >
                {t("common.actions.cancel")}
              </Button>
              <Button disabled={splitRoomAssetMutation.isPending}>
                {splitRoomAssetMutation.isPending
                  ? t("roomAssets.split.splitting")
                  : t("roomAssets.split.submit")}
              </Button>
            </div>
          </Form>
        )}
      </div>
    </Modal>
  );
};
