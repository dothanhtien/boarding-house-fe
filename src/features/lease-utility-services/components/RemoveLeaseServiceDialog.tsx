import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useRemoveLeaseUtilityService } from "@/features/lease-utility-services/mutations";
import type { LeaseUtilityService } from "@/features/lease-utility-services/types";
import { getStaleStateErrorMessage } from "@/features/lease-utility-services/utils";

interface RemoveLeaseServiceDialogProps {
  leaseId: string;
  service: LeaseUtilityService;
  onClose: () => void;
}

export const RemoveLeaseServiceDialog: React.FC<
  RemoveLeaseServiceDialogProps
> = ({ leaseId, service, onClose }) => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const removeMutation = useRemoveLeaseUtilityService();

  const handleConfirm = () => {
    removeMutation.mutate(
      { leaseId, serviceId: service.serviceId },
      {
        onSuccess: () => {
          onClose();
          toast.success(t("leaseUtilityServices.removed"));
        },
        onError: (error) => {
          const staleMessage = getStaleStateErrorMessage(error, t);
          if (staleMessage) {
            toast.error(staleMessage);
            onClose();
          }
        },
      },
    );
  };

  return (
    <ConfirmDeleteDialog
      title={t("leaseUtilityServices.removeTitle")}
      description={
        <>
          {t.rich("leaseUtilityServices.removeConfirm", {
            name: service.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={removeMutation.isPending}
      errorMessage={
        removeMutation.error
          ? localizeApiError(removeMutation.error).message
          : undefined
      }
      onClose={onClose}
      onConfirm={handleConfirm}
    />
  );
};
