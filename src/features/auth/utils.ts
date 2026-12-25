import { type AppTranslator, englishTranslator } from "@/i18n/translator";

const SECONDS_PER_MINUTE = 60;

export function formatRetryAfter(
  seconds: number,
  t: AppTranslator = englishTranslator,
): string {
  const total = Math.max(0, Math.ceil(seconds));
  if (total <= SECONDS_PER_MINUTE) {
    return t("common.duration.seconds", { count: total });
  }

  const totalMinutes = Math.ceil(total / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(t("common.duration.hours", { count: hours }));
  if (minutes > 0) parts.push(t("common.duration.minutes", { count: minutes }));
  return parts.join(" ");
}
