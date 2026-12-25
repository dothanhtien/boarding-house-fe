import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Messages } from "@/messages/en";

const APP_NAME = "Boarding House";

export async function pageMetadata(
  page: keyof Messages["metadata"],
): Promise<Metadata> {
  const t = await getTranslations("metadata");

  return {
    title: `${t(`${page}.title`)} | ${APP_NAME}`,
    description: t(`${page}.description`),
  };
}
