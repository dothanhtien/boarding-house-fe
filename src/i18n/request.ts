import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import en, { type Messages } from "@/messages/en";
import vi from "@/messages/vi";
import { LOCALE_COOKIE, TIME_ZONE, type Locale, resolveLocale } from "./config";
import { mergeMessages } from "./mergeMessages";

const MESSAGES: Record<Locale, Messages> = {
  en,
  vi: mergeMessages(en, vi) as Messages,
};

export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const locale = resolveLocale({
    cookie: cookieStore.get(LOCALE_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });

  return { locale, messages: MESSAGES[locale], timeZone: TIME_ZONE };
});
