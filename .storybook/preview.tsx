import type { Decorator, Preview } from "@storybook/nextjs";
import { withThemeByClassName } from "@storybook/addon-themes";
import { NextIntlClientProvider } from "next-intl";
import { Lexend } from "next/font/google";
import { isLocale, type Locale, TIME_ZONE } from "@/i18n/config";
import { mergeMessages } from "@/i18n/mergeMessages";
import en, { type Messages } from "@/messages/en";
import vi from "@/messages/vi";
import "../src/app/globals.css";
import "./preview.css";

const lexend = Lexend({ subsets: ["latin", "vietnamese"] });

const MESSAGES: Record<Locale, Messages> = {
  en,
  vi: mergeMessages(en, vi) as Messages,
};

const DEFAULT_LOCALE: Locale = "en";

const withIntl: Decorator = (Story, { globals }) => {
  const locale = isLocale(globals.locale) ? globals.locale : DEFAULT_LOCALE;

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone={TIME_ZONE}
    >
      <div className={lexend.className}>
        <Story />
      </div>
    </NextIntlClientProvider>
  );
};

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    nextjs: { appDirectory: true },
  },
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "vi", title: "Tiếng Việt" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: DEFAULT_LOCALE },
  decorators: [
    withIntl,
    withThemeByClassName({
      themes: { light: "", dark: "dark" },
      defaultTheme: "light",
      parentSelector: "html",
    }),
  ],
};

export default preview;
