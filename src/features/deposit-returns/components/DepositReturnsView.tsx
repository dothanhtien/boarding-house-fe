"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { PageTitle } from "@/components/common/PageTitle";
import { Tabs, type TabItem } from "@/components/ui/tabs/Tabs";
import { ROUTES } from "@/config/routeDefinition";
import { DepositReturnsTab } from "@/features/deposit-returns/constants";
import { parseDepositReturnListQuery } from "@/features/deposit-returns/utils";
import { AwaitingDepositReturnsList } from "./AwaitingDepositReturnsList";
import { DepositReturnsList } from "./DepositReturnsList";

export const DepositReturnsView: React.FC = () => {
  const t = useTranslations("depositReturns");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { view, propertyId } = parseDepositReturnListQuery(searchParams);

  const tabs: TabItem<DepositReturnsTab>[] = [
    { value: DepositReturnsTab.Returns, label: t("title") },
    { value: DepositReturnsTab.Awaiting, label: t("awaiting.tab") },
  ];

  const handleTabChange = (next: DepositReturnsTab) => {
    if (next === view) return;
    router.replace(
      ROUTES.depositReturns({
        view: next === DepositReturnsTab.Awaiting ? next : undefined,
        propertyId: propertyId || undefined,
      }),
      { scroll: false },
    );
  };

  return (
    <div>
      <PageTitle title={t("title")} />

      <Tabs
        tabs={tabs}
        value={view}
        onChange={handleTabChange}
        ariaLabel={t("title")}
        className="mb-5"
      />

      {view === DepositReturnsTab.Awaiting ? (
        <AwaitingDepositReturnsList />
      ) : (
        <DepositReturnsList />
      )}
    </div>
  );
};
