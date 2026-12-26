import type { AppTranslator } from "@/i18n/translator";
export function formatSavingLabel(
  idleLabel: string,
  progress: number | null,
  t: AppTranslator,
) {
  if (progress === null || progress >= 100) return idleLabel;
  return t("roomAssets.uploading", { progress });
}
