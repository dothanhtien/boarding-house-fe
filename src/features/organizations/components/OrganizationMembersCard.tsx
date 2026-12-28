"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import {
  MobileCardActions,
  mobileCardActionClassName,
} from "@/components/ui/table/MobileCardActions";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { Card } from "@/components/ui/card";
import { useModal } from "@/hooks/useModal";
import { PlusIcon } from "@/icons";
import type { Organization, OrganizationMember } from "../types";
import { isOwnerMember } from "../utils";
import { AddOrganizationMemberModal } from "./AddOrganizationMemberModal";
import { RemoveOrganizationMemberDialog } from "./RemoveOrganizationMemberDialog";

interface OrganizationMembersCardProps {
  organization: Organization;
  // organization-member:create|delete
  canManage: boolean;
  // See OrganizationPermissions.canSearchAllUsers.
  canSearchAllUsers: boolean;
}

const RoleBadge: React.FC<{ member: OrganizationMember }> = ({ member }) => {
  const t = useTranslations("organizations");

  return isOwnerMember(member) ? (
    <Badge size="sm" color="warning">
      {t("owner")}
    </Badge>
  ) : (
    <Badge size="sm" color="primary">
      {member.roleName}
    </Badge>
  );
};

interface MemberCardProps {
  member: OrganizationMember;
  canManage: boolean;
  onRemove: (member: OrganizationMember) => void;
}

const MemberCard: React.FC<MemberCardProps> = ({
  member,
  canManage,
  onRemove,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-gray-800 dark:text-white/90">
            {member.userFullName}
          </p>
          <p className="text-theme-xs break-all">{member.userEmail ?? "—"}</p>
          <p className="text-theme-xs">
            {t("organizations.members.joined", {
              date: formatDate(member.createdAt),
            })}
          </p>
        </div>
        <RoleBadge member={member} />
      </div>

      {canManage && !isOwnerMember(member) && (
        <MobileCardActions>
          <button
            type="button"
            aria-label={t("common.actions.removeItem", {
              name: member.userFullName,
            })}
            onClick={() => onRemove(member)}
            className={mobileCardActionClassName("danger")}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            {t("common.actions.remove")}
          </button>
        </MobileCardActions>
      )}
    </div>
  );
};

export const OrganizationMembersCard: React.FC<
  OrganizationMembersCardProps
> = ({ organization, canManage, canSearchAllUsers }) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const addModal = useModal();
  const [memberToRemove, setMemberToRemove] =
    useState<OrganizationMember | null>(null);
  const removableMember =
    canManage && memberToRemove
      ? (organization.members ?? []).find(
          (member) => member.id === memberToRemove.id && !isOwnerMember(member),
        )
      : undefined;

  const columns: SortableColumn<OrganizationMember>[] = [
    {
      label: t("common.fields.name"),
      cellClassName:
        "text-theme-sm px-5 py-4 text-start font-medium text-gray-800 sm:px-6 dark:text-white/90",
      render: (member) => member.userFullName,
    },
    {
      label: t("common.fields.email"),
      render: (member) => member.userEmail ?? "—",
    },
    {
      label: t("organizations.members.role"),
      render: (member) => <RoleBadge member={member} />,
    },
    {
      label: t("organizations.members.joinedAt"),
      render: (member) => formatDate(member.createdAt),
    },
  ];

  if (canManage) {
    columns.push({
      label: t("common.fields.actions"),
      render: (member) =>
        isOwnerMember(member) ? (
          <span className="text-theme-xs text-gray-400 dark:text-gray-500">
            {t("organizations.members.changeOwnerHint")}
          </span>
        ) : (
          <button
            type="button"
            aria-label={t("common.actions.removeItem", {
              name: member.userFullName,
            })}
            onClick={() => setMemberToRemove(member)}
            className="text-error-500 hover:text-error-600 cursor-pointer"
          >
            <Trash2 className="h-5 w-5" aria-hidden />
          </button>
        ),
    });
  }

  return (
    <Card as="section">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {t("organizations.members.title")}
          </h4>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            {organization.members?.length ?? 0}
          </span>
        </div>

        {canManage && (
          <Button
            type="button"
            size="sm"
            startIcon={<PlusIcon />}
            onClick={addModal.openModal}
          >
            {t("organizations.members.add")}
          </Button>
        )}
      </div>

      <SortableDataTable
        columns={columns}
        rows={organization.members ?? []}
        rowKey={(member) => member.id}
        isLoading={false}
        onSortChange={() => {}}
        emptyMessage={t("organizations.members.none")}
        minWidthClassName="min-w-[700px]"
        renderMobileCard={(member) => (
          <MemberCard
            member={member}
            canManage={canManage}
            onRemove={setMemberToRemove}
          />
        )}
      />

      {canManage && (
        <AddOrganizationMemberModal
          organization={organization}
          searchAllUsers={canSearchAllUsers}
          isOpen={addModal.isOpen}
          onClose={addModal.closeModal}
        />
      )}

      {removableMember && (
        <RemoveOrganizationMemberDialog
          organization={organization}
          member={removableMember}
          onClose={() => setMemberToRemove(null)}
        />
      )}
    </Card>
  );
};
