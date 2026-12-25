import { createTranslator } from "next-intl";
import type { AppTranslator } from "@/i18n/translator";
import messages from "@/messages/en";

export const testTranslator = createTranslator({
  locale: "en",
  messages,
}) as unknown as AppTranslator;
