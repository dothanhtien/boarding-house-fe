import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import {
  MEDIA_ALLOWED_IMAGE_MIME_TYPES,
  MEDIA_MAX_FILE_NAME_LENGTH,
  MEDIA_MAX_FILE_SIZE_BYTES,
  MEDIA_MAX_FILES_PER_REQUEST,
} from "@/config/media";
import { money, requiredChoice } from "@/utils/schemas";
import type { AssetCondition } from "./types";

export const buildImageFilesSchema = (t: AppTranslator) =>
  z
    .array(z.instanceof(File))
    .max(
      MEDIA_MAX_FILES_PER_REQUEST,
      t("roomAssets.errors.tooManyImages", {
        max: MEDIA_MAX_FILES_PER_REQUEST,
      }),
    )
    .superRefine((files, ctx) => {
      const allowedTypes: readonly string[] = MEDIA_ALLOWED_IMAGE_MIME_TYPES;
      const invalid = files.find(
        (file) =>
          file.size === 0 ||
          file.size > MEDIA_MAX_FILE_SIZE_BYTES ||
          !allowedTypes.includes(file.type) ||
          file.name.length > MEDIA_MAX_FILE_NAME_LENGTH,
      );
      if (!invalid) return;

      let message: string;
      if (invalid.size === 0)
        message = t("roomAssets.errors.fileEmpty", { name: invalid.name });
      else if (invalid.size > MEDIA_MAX_FILE_SIZE_BYTES)
        message = t("roomAssets.errors.fileTooLarge", {
          name: invalid.name,
          max: MEDIA_MAX_FILE_SIZE_BYTES / 1024 / 1024,
        });
      else if (!allowedTypes.includes(invalid.type))
        message = t("roomAssets.errors.fileType", { name: invalid.name });
      else
        message = t("roomAssets.errors.fileName", {
          name: invalid.name,
          max: MEDIA_MAX_FILE_NAME_LENGTH,
        });

      ctx.addIssue({ code: "custom", message });
    });

const buildRoomAssetBaseSchema = (t: AppTranslator) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("common.fields.name") }))
      .max(
        100,
        t("validation.tooLong", { label: t("common.fields.name"), max: 100 }),
      ),
    quantity: z
      .string()
      .refine((value) => /^\d+$/.test(value) && Number(value) >= 1, {
        message: t("rooms.errors.quantityInvalid"),
      }),
    purchaseDate: z.string(),
    purchaseUnitPrice: money(
      t("roomAssets.purchaseUnitPrice"),
      {
        required: false,
        allowZero: false,
      },
      t,
    ),
    note: z.string(),
  });

export const buildCreateRoomAssetSchema = (t: AppTranslator) =>
  buildRoomAssetBaseSchema(t).extend({
    files: buildImageFilesSchema(t),
  });

export type CreateRoomAssetFormValues = z.infer<
  ReturnType<typeof buildCreateRoomAssetSchema>
>;

export const buildUpdateRoomAssetSchema = (t: AppTranslator) =>
  buildRoomAssetBaseSchema(t);

export type UpdateRoomAssetFormValues = z.infer<
  ReturnType<typeof buildUpdateRoomAssetSchema>
>;

const buildAssetConditionSchema = (t: AppTranslator) =>
  z.enum(["good", "damaged", "broken"], {
    message: t("validation.required", {
      label: t("roomAssets.conditionLabel"),
    }),
  });

export const buildRecordConditionSchema = (t: AppTranslator) =>
  z.object({
    newCondition: requiredChoice(
      buildAssetConditionSchema(t),
      t("roomAssets.conditionLabel"),
      t,
    ),
    note: z.string(),
    files: buildImageFilesSchema(t),
  });

export type RecordConditionFormInput = z.input<
  ReturnType<typeof buildRecordConditionSchema>
>;
export type RecordConditionFormValues = z.output<
  ReturnType<typeof buildRecordConditionSchema>
>;

export const buildSplitRoomAssetSchema = (
  maxQuantity: number,
  currentCondition: AssetCondition,
  t: AppTranslator,
) =>
  z.object({
    quantity: z
      .string()
      .refine(
        (value) =>
          /^\d+$/.test(value) &&
          Number(value) >= 1 &&
          Number(value) <= maxQuantity - 1,
        {
          message: t("roomAssets.errors.splitQuantity", {
            max: maxQuantity - 1,
          }),
        },
      ),
    newCondition: buildAssetConditionSchema(t).refine(
      (value) => value !== currentCondition,
      { message: t("roomAssets.errors.sameCondition") },
    ),
    note: z.string(),
  });

export type SplitRoomAssetFormValues = z.infer<
  ReturnType<typeof buildSplitRoomAssetSchema>
>;
