import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { Locale } from "@/i18n/config";

dayjs.extend(utc);

/** For API payloads and comparisons, never for display (see `DateStyle`). */
export const DateFormat = {
  Date: "YYYY-MM-DD",
} as const;

const DEFAULT_PLACEHOLDER = "—";

export const DateStyle = {
  Date: "date",
  DateTime: "dateTime",
  DateTimeWithSeconds: "dateTimeWithSeconds",
} as const;

export type DateStyle = (typeof DateStyle)[keyof typeof DateStyle];

const DISPLAY_FORMATS: Record<Locale, Record<DateStyle, string>> = {
  en: {
    date: "YYYY-MM-DD",
    dateTime: "YYYY-MM-DD HH:mm",
    dateTimeWithSeconds: "YYYY-MM-DD HH:mm:ss",
  },
  vi: {
    date: "DD/MM/YYYY",
    dateTime: "DD/MM/YYYY HH:mm",
    dateTimeWithSeconds: "DD/MM/YYYY HH:mm:ss",
  },
};

export type FormatDate = (
  value: string | null | undefined,
  style?: DateStyle,
  placeholder?: string,
) => string;

export const createDateFormatter =
  (locale: Locale): FormatDate =>
  (
    value,
    style = DateStyle.DateTimeWithSeconds,
    placeholder = DEFAULT_PLACEHOLDER,
  ) =>
    value ? dayjs(value).format(DISPLAY_FORMATS[locale][style]) : placeholder;

export const isDateValue = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  dayjs.utc(value).format(DateFormat.Date) === value;

export const getUtcToday = () => dayjs.utc().format(DateFormat.Date);
