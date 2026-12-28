"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { LOCALES, type Locale } from "@/i18n/config";
import { setLocaleCookie } from "@/i18n/localeCookie";

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  vi: "Tiếng Việt",
};

interface LanguageSwitcherProps {
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = "",
}) => {
  const t = useTranslations("common");
  const currentLocale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const select = (locale: Locale) => {
    if (locale === currentLocale) return;
    setLocaleCookie(locale);
    startTransition(() => router.refresh());
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={`inline-flex rounded-lg bg-gray-100 p-0.5 dark:bg-gray-800 ${className}`}
    >
      {LOCALES.map((locale) => {
        const isCurrent = locale === currentLocale;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            aria-pressed={isCurrent}
            disabled={isPending}
            onClick={() => select(locale)}
            className={`text-theme-xs flex-1 rounded-md px-3 py-1.5 font-medium whitespace-nowrap transition disabled:opacity-60 ${
              isCurrent
                ? "shadow-theme-xs bg-white text-gray-900 dark:bg-gray-700 dark:text-white"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
          >
            {LOCALE_LABELS[locale]}
          </button>
        );
      })}
    </div>
  );
};
