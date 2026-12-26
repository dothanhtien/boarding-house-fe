"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { SkeletonDetailPage } from "@/components/ui/skeleton";
import { useMe } from "@/features/auth/queries";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { AccountVariant } from "../constants";
import { AccessCard } from "./AccessCard";
import { AccountCard } from "./AccountCard";
import { ChangePasswordCard } from "./ChangePasswordCard";

export const MyAccountView: React.FC = () => {
  const t = useTranslations("account");
  const localizeApiError = useLocalizeApiError();
  const { data: user, isLoading, error } = useMe();

  if (isLoading) return <SkeletonDetailPage infoCount={4} extraCards={2} />;
  if (error || !user) {
    return (
      <p className="text-error-500 text-sm">
        {error ? localizeApiError(error).message : t("loadFailed")}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <AccountCard user={user} variant={AccountVariant.Manage} />
      <ChangePasswordCard variant={AccountVariant.Manage} />
      <AccessCard user={user} />
    </div>
  );
};
