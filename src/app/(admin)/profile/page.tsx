import React from "react";
import { useTranslations } from "next-intl";
import { PageTitle } from "@/components/common/PageTitle";
import { MyAccountView } from "@/features/account/components/MyAccountView";
import { pageMetadata } from "@/i18n/pageMetadata";

export const generateMetadata = () => pageMetadata("profile");

export default function Profile() {
  const t = useTranslations("account");

  return (
    <div>
      <PageTitle title={t("title")} />
      <MyAccountView />
    </div>
  );
}
