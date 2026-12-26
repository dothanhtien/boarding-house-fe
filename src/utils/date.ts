import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { Locale } from "@/i18n/config";

dayjs.extend(utc);

export const DateFormat = {
  Date: "YYYY-MM-DD",
  DateTime: "YYYY-MM-DD HH:mm",
  DateTimeWithSeconds: "YYYY-MM-DD HH:mm:ss",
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

/** For components use `useFormatDate`. Never send the result to the API. */
export const createDateFormatter =
  (locale: Locale): FormatDate =>
  (
    value,
    style = DateStyle.DateTimeWithSeconds,
    placeholder = DEFAULT_PLACEHOLDER,
  ) =>
    value ? dayjs(value).format(DISPLAY_FORMATS[locale][style]) : placeholder;

export function formatDate(
  value: string | null,
  format: string = DateFormat.DateTimeWithSeconds,
  placeholder: string = DEFAULT_PLACEHOLDER,
) {
  return value ? dayjs(value).format(format) : placeholder;
}

export const getUtcToday = () => dayjs.utc().format(DateFormat.Date);
