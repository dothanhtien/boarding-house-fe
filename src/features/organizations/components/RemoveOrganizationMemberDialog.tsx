import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog/ConfirmDeleteDialog";
import { useRemoveOrganizationMember } from "../mutations";
import type { Organization, OrganizationMember } from "../types";

interface RemoveOrganizationMemberDialogProps {
  organization: Organization;
  member: OrganizationMember;
  onClose: () => void;
}

export function RemoveOrganizationMemberDialog({
  organization,
  member,
  onClose,
}: RemoveOrganizationMemberDialogProps) {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const removeMemberMutation = useRemoveOrganizationMember();

  function handleClose() {
    removeMemberMutation.reset();
    onClose();
  }

  function handleConfirm() {
    removeMemberMutation.mutate(
      { organizationId: organization.id, memberId: member.id },
      {
        onSuccess: () => {
          handleClose();
          toast.success(
            t("organizations.members.removed", {
              name: member.userFullName,
              organization: organization.name,
            }),
          );
        },
      },
    );
  }

  return (
    <ConfirmDeleteDialog
      title={t("organizations.members.remove")}
      description={
        <>
          {t.rich("organizations.members.removeConfirm", {
            name: member.userFullName,
            organization: organization.name,
            b: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
            b2: (chunks) => (
              <span className="font-medium text-gray-800 dark:text-white/90">
                {chunks}
              </span>
            ),
          })}
        </>
      }
      isPending={removeMemberMutation.isPending}
      errorMessage={
        removeMemberMutation.error
          ? localizeApiError(removeMemberMutation.error).message
          : undefined
      }
      confirmLabel={t("common.actions.remove")}
      pendingLabel={t("organizations.members.removing")}
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
