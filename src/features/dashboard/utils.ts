import dayjs from "dayjs";
import "@/utils/date";

export function formatPercent(rate: number) {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(rate);
}

export function getRatio(part: number, whole: number) {
  return whole > 0 ? part / whole : 0;
}

export function getDaysUntil(endDate: string, today: string) {
  return dayjs.utc(endDate).diff(dayjs.utc(today), "day");
}

export function formatDaysLeft(days: number) {
  if (days < 0) return `${-days} day${days === -1 ? "" : "s"} overdue`;
  if (days === 0) return "Ends today";
  return `${days} day${days === 1 ? "" : "s"} left`;
}
