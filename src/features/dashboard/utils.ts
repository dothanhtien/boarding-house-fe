import dayjs from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import { DateFormat } from "@/utils/date";
import { toBillingMonth } from "@/utils/month";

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

export function formatDaysLeft(days: number, t: AppTranslator) {
  if (days < 0) return t("dashboard.expiring.overdue", { count: -days });
  if (days === 0) return t("dashboard.expiring.today");
  return t("dashboard.expiring.left", { count: days });
}

export function getRevenueRange(month: string, months: number) {
  const to = toBillingMonth(month);
  return {
    from: dayjs
      .utc(to)
      .subtract(months - 1, "month")
      .format(DateFormat.Date),
    to,
  };
}

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCompactAmount = (amount: number) =>
  compactNumber.format(amount);
