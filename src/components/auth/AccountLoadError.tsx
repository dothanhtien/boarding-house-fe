"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { FullPageMessage } from "@/components/auth/FullPageMessage";
import Button from "@/components/ui/button/Button";

interface AccountLoadErrorProps {
  onRetry: () => void;
  isRetrying: boolean;
  onGoToDashboard?: () => void;
}

export const AccountLoadError: React.FC<AccountLoadErrorProps> = ({
  onRetry,
  isRetrying,
  onGoToDashboard,
}) => {
  const t = useTranslations();

  return (
    <FullPageMessage
      message={t("errorPages.accountLoadFailed")}
      action={
        <div className="flex items-center justify-center gap-3">
          <Button
            size="sm"
            variant="outline"
            disabled={isRetrying}
            onClick={onRetry}
          >
            {isRetrying
              ? t("common.actions.retrying")
              : t("common.actions.retry")}
          </Button>
          {onGoToDashboard && (
            <Button size="sm" onClick={onGoToDashboard}>
              {t("errorPages.goToDashboard")}
            </Button>
          )}
        </div>
      }
    />
  );
};
