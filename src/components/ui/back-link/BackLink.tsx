"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { canGoBackInApp } from "@/hooks/useGoBack";
import { ChevronLeftIcon } from "@/icons";

interface BackLinkProps {
  fallbackHref: string;
  className?: string;
}

export const backLinkClassName =
  "inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300";

export const BackLink: React.FC<BackLinkProps> = ({
  fallbackHref,
  className = "mb-4",
}) => {
  const t = useTranslations("common.actions");
  const router = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (!canGoBackInApp()) return;
    event.preventDefault();
    router.back();
  };

  return (
    <Link
      href={fallbackHref}
      replace
      onClick={handleClick}
      className={`${backLinkClassName} ${className}`}
    >
      <ChevronLeftIcon className="h-5 w-5" aria-hidden />
      {t("back")}
    </Link>
  );
};
