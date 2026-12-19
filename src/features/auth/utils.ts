const SECONDS_PER_MINUTE = 60;

const plural = (count: number, unit: string) =>
  `${count} ${unit}${count === 1 ? "" : "s"}`;

export function formatRetryAfter(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  if (total <= SECONDS_PER_MINUTE) return plural(total, "second");

  const totalMinutes = Math.ceil(total / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return plural(minutes, "minute");
  if (minutes === 0) return plural(hours, "hour");
  return `${plural(hours, "hour")} ${plural(minutes, "minute")}`;
}
