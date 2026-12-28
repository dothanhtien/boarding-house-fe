import {
  MEDIA_ALLOWED_IMAGE_MIME_TYPES,
  MEDIA_MAX_FILE_NAME_LENGTH,
  MEDIA_MAX_FILE_SIZE_BYTES,
} from "@/config/media";
import type { AppTranslator } from "@/i18n/translator";

export const getAvatarFileError = (
  file: File,
  t: AppTranslator,
): string | null => {
  const allowedTypes: readonly string[] = MEDIA_ALLOWED_IMAGE_MIME_TYPES;
  if (!allowedTypes.includes(file.type)) {
    return t("account.photo.wrongType");
  }
  if (file.size === 0) return t("account.photo.empty");
  if (file.size > MEDIA_MAX_FILE_SIZE_BYTES) {
    return t("account.photo.tooLarge", {
      max: MEDIA_MAX_FILE_SIZE_BYTES / 1024 / 1024,
    });
  }
  if (file.name.length > MEDIA_MAX_FILE_NAME_LENGTH) {
    return t("account.photo.nameTooLong", { max: MEDIA_MAX_FILE_NAME_LENGTH });
  }
  return null;
};
