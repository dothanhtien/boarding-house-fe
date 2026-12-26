import { useMemo } from "react";
import { useTranslations } from "next-intl";

export type AppTranslator = ReturnType<typeof useTranslations<never>>;

export function useLocalizedSchema<T>(buildSchema: (t: AppTranslator) => T): T {
  const t = useTranslations();
  return useMemo(() => buildSchema(t), [buildSchema, t]);
}
