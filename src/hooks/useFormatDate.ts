import { useMemo } from "react";
import { useLocale } from "next-intl";
import { createDateFormatter } from "@/utils/date";

export function useFormatDate() {
  const locale = useLocale();
  return useMemo(() => createDateFormatter(locale), [locale]);
}
