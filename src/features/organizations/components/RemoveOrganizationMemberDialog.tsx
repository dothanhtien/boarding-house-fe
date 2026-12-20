import React from "react";
import { toast } from "sonner";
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
            `${member.userFullName} removed from ${organization.name}`,
          );
        },
      },
    );
  }

  return (
    <ConfirmDeleteDialog
      title="Remove member"
      description={
        <>
          Remove{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {member.userFullName}
          </span>{" "}
          from{" "}
          <span className="font-medium text-gray-800 dark:text-white/90">
            {organization.name}
          </span>
          ? They lose access to this organization right away.
        </>
      }
      isPending={removeMemberMutation.isPending}
      errorMessage={removeMemberMutation.error?.message}
      confirmLabel="Remove"
      pendingLabel="Removing..."
      onClose={handleClose}
      onConfirm={handleConfirm}
    />
  );
}
