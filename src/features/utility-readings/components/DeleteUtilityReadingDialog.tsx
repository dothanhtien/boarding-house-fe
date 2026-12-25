import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useDeleteUtilityReading } from "@/features/utility-readings/mutations";
import type { UtilityReading } from "@/features/utility-readings/types";
import { formatMeterValue } from "@/features/utility-readings/utils";

interface DeleteUtilityReadingDialogProps {
  roomNumber: string;
  reading: UtilityReading;
  onClose: () => void;
}

export const DeleteUtilityReadingDialog: React.FC<
  DeleteUtilityReadingDialogProps
> = ({ roomNumber, reading, onClose }) => {
  const t = useTranslations("utilityReadings");
  const localizeApiError = useLocalizeApiError();
  const deleteMutation = useDeleteUtilityReading();

  const handleConfirm = () => {
    deleteMutation.mutate(
      { roomId: reading.roomId, readingId: reading.id },
      {
        onSuccess: () => {
          onClose();
          toast.success(t("deleted"));
        },
      },
    );
  };

  return (
    <ConfirmDeleteDialog
      title={t("deleteTitle")}
      description={
        <>
          {t.rich("deleteConfirm", {
            service: reading.serviceName,
            number: roomNumber,
            value: formatMeterValue(reading.currentValue),
            unit: reading.unit,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
            room: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={deleteMutation.isPending}
      errorMessage={
        deleteMutation.error
          ? localizeApiError(deleteMutation.error).message
          : undefined
      }
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
};
