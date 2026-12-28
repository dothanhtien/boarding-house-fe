import React from "react";
import { HttpStatus } from "@/enums/httpStatus";
import type { ApiError } from "@/lib/axios";
import { PortalDetailSkeleton } from "./PortalDetailSkeleton";
import { PortalErrorMessage } from "./PortalErrorMessage";
import { PortalMessage } from "./PortalMessage";

interface DetailStateProps {
  isLoading: boolean;
  error: ApiError | null;
  notFoundMessage: string;
  loadingFallback?: React.ReactNode;
}

export const DetailState: React.FC<DetailStateProps> = ({
  isLoading,
  error,
  notFoundMessage,
  loadingFallback = <PortalDetailSkeleton />,
}) => {
  if (isLoading) return <>{loadingFallback}</>;
  if (!error) return null;
  if (error.status === HttpStatus.NotFound) {
    return <PortalMessage>{notFoundMessage}</PortalMessage>;
  }
  return <PortalErrorMessage error={error} />;
};
