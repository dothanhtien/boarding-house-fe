import React from "react";
import {
  type LocalizableError,
  useLocalizeApiError,
} from "@/i18n/useLocalizeApiError";
import { PortalMessage } from "./PortalMessage";

interface PortalErrorMessageProps {
  error: LocalizableError;
}

export const PortalErrorMessage: React.FC<PortalErrorMessageProps> = ({
  error,
}) => {
  const localizeApiError = useLocalizeApiError();

  return (
    <PortalMessage tone="error">
      {localizeApiError(error).message}
    </PortalMessage>
  );
};
