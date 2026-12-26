import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { ApiErrorCode } from "@/enums/apiErrorCode";
import type { ApiError } from "@/lib/axios";

const SERVER_ERROR_STATUS = 500;

export type LocalizableError = { message: string } & Partial<
  Pick<ApiError, "status" | "errorCode">
>;

export function useLocalizeApiError() {
  const t = useTranslations("apiErrors");

  return useCallback(
    <T extends LocalizableError>(error: T): T => {
      if (error.errorCode === ApiErrorCode.Timeout) {
        return { ...error, message: t("timeout") };
      }
      if (error.errorCode === ApiErrorCode.Network) {
        return { ...error, message: t("network") };
      }
      if (error.status && error.status >= SERVER_ERROR_STATUS) {
        return { ...error, message: t("server") };
      }
      return error;
    },
    [t],
  );
}
