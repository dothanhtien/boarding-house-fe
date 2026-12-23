import {
  MEDIA_ALLOWED_IMAGE_MIME_TYPES,
  MEDIA_MAX_FILE_NAME_LENGTH,
  MEDIA_MAX_FILE_SIZE_BYTES,
} from "@/config/media";

export const getAvatarFileError = (file: File): string | null => {
  const allowedTypes: readonly string[] = MEDIA_ALLOWED_IMAGE_MIME_TYPES;
  if (!allowedTypes.includes(file.type)) {
    return "Choose a JPEG, PNG or WebP image";
  }
  if (file.size === 0) return "The image is empty";
  if (file.size > MEDIA_MAX_FILE_SIZE_BYTES) {
    return `The image exceeds ${MEDIA_MAX_FILE_SIZE_BYTES / 1024 / 1024} MB`;
  }
  if (file.name.length > MEDIA_MAX_FILE_NAME_LENGTH) {
    return `The file name exceeds ${MEDIA_MAX_FILE_NAME_LENGTH} characters`;
  }
  return null;
};
