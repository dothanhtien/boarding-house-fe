"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/routeDefinition";

// TypeScript has no types for the Navigation API yet
interface NavigationApi {
  canGoBack: boolean;
  currentEntry: { index: number } | null;
  entries: () => { url: string | null }[];
}

const SKIPPED_PATHS: string[] = [
  ROUTES.signIn,
  ROUTES.signUp,
  ROUTES.checkEmail(),
  ROUTES.verifyEmail,
  ROUTES.forgotPassword(),
  ROUTES.resetPassword,
  ROUTES.tenantPortalVnPayReturn,
  ROUTES.tenantPortalMoMoReturn,
];

// Not `history.length`: it also counts pages of other sites
export const canGoBackInApp = () => {
  const { navigation } = window as Window & { navigation?: NavigationApi };
  if (!navigation?.canGoBack || !navigation.currentEntry) return false;

  const previousUrl =
    navigation.entries()[navigation.currentEntry.index - 1]?.url;
  return (
    !!previousUrl && !SKIPPED_PATHS.includes(new URL(previousUrl).pathname)
  );
};

export const useGoBack = (fallbackHref: string) => {
  const router = useRouter();

  return useCallback(() => {
    if (canGoBackInApp()) router.back();
    else router.replace(fallbackHref);
  }, [router, fallbackHref]);
};
