import React, { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AccountLoadError } from "@/components/auth/AccountLoadError";
import { HttpStatus } from "@/enums/httpStatus";
import { useMe } from "@/features/auth/queries";
import { clearSessionMarker, setSessionMarker } from "@/utils/sessionMarker";
import { ROUTES } from "@/config/routeDefinition";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  fallback,
}) => {
  const {
    data: user,
    error,
    isPending,
    isFetching,
    refetch,
  } = useMe({ refetchOnMount: "always" });
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isSignedOut =
    !isPending && (error ? error.status === HttpStatus.Unauthorized : !user);
  const isSignedIn = !!user && !error;

  useEffect(() => {
    if (isSignedOut) {
      clearSessionMarker();
      const search = searchParams.toString();
      const redirectTarget = search ? `${pathname}?${search}` : pathname;
      router.replace(
        `${ROUTES.signIn}?redirect=${encodeURIComponent(redirectTarget)}`,
      );
    } else if (isSignedIn) {
      setSessionMarker();
    }
  }, [isSignedOut, isSignedIn, router, pathname, searchParams]);

  if (isPending || isSignedOut) return <>{fallback}</>;
  if (!user) {
    return (
      <AccountLoadError onRetry={() => refetch()} isRetrying={isFetching} />
    );
  }

  return <>{children}</>;
};
