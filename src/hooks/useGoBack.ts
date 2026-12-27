"use client";

import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/config/routeDefinition";
import { getPreviousAppPath, goBackOnce } from "@/utils/appHistory";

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

const useGoBackWhen = (
  canGoBackTo: (previousPath: string) => boolean,
  fallbackHref: string,
) => {
  const router = useRouter();
  const pathname = usePathname();

  return () => {
    // Double click: the URL has changed but this page is still shown
    if (window.location.pathname !== pathname) return;

    const previousPath = getPreviousAppPath();
    if (previousPath && canGoBackTo(previousPath)) goBackOnce(router.back);
    else router.replace(fallbackHref);
  };
};

export const useGoBack = (fallbackHref: string) =>
  useGoBackWhen((path) => !SKIPPED_PATHS.includes(path), fallbackHref);

// The previous page may belong to the deleted item
export const useGoBackAfterDelete = (
  fallbackHref: string,
  otherSafePaths: string[] = [],
) =>
  useGoBackWhen(
    (path) => path === fallbackHref || otherSafePaths.includes(path),
    fallbackHref,
  );
