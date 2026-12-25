import { useMemo } from "react";
import { createTranslator, useTranslations } from "next-intl";
import common from "@/messages/en/common.json";
import validation from "@/messages/en/validation.json";

export type AppTranslator = ReturnType<typeof useTranslations<never>>;

export const englishTranslator = createTranslator({
  locale: "en",
  messages: { common, validation },
}) as unknown as AppTranslator;

export function useLocalizedSchema<T>(buildSchema: (t: AppTranslator) => T): T {
  const t = useTranslations();
  return useMemo(() => buildSchema(t), [buildSchema, t]);
}
