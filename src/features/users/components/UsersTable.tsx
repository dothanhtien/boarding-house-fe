import React from "react";
import { useTranslations } from "next-intl";
import { SquarePen, Trash2 } from "lucide-react";
import { useFormatDate } from "@/hooks/useFormatDate";
import {
  SortableDataTable,
  type SortableColumn,
} from "@/components/ui/table/SortableDataTable";
import Badge from "@/components/ui/badge/Badge";
import {
  MobileCardActions,
  mobileCardActionClassName,
} from "@/components/ui/table/MobileCardActions";
import type { User } from "@/features/users/types";

interface UsersTableProps {
  users: User[];
  isLoading: boolean;
  isFetching?: boolean;
  hasError?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSortChange: (field: string) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  currentUserId?: string;
}

const StatusBadge: React.FC<{ user: User }> = ({ user }) => {
  const t = useTranslations();

  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
      <Badge size="sm" color={user.isActive ? "success" : "error"}>
        {user.isActive ? t("common.active") : t("common.inactive")}
      </Badge>
      {user.awaitingEmailVerification && (
        <Badge size="sm" color="warning">
          {t("users.emailNotVerified")}
        </Badge>
      )}
    </span>
  );
};

interface UserCardProps {
  user: User;
  canManage: boolean;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const UserCard: React.FC<UserCardProps> = ({
  user,
  canManage,
  onEdit,
  onDelete,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const contacts = [user.email, user.phone].filter(Boolean);
  const roles = [
    ...(user.platformRole ? [user.platformRole.name] : []),
    ...user.organizations.map(
      (membership) => `${membership.organizationName} - ${membership.roleName}`,
    ),
  ];

  return (
    <div className="text-theme-sm space-y-3 px-4 py-4 text-gray-500 dark:text-gray-400">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-gray-800 dark:text-white/90">
            {user.fullName}
          </p>
          {contacts.length > 0 && (
            <p className="text-theme-xs break-all">{contacts.join(" · ")}</p>
          )}
        </div>
        <StatusBadge user={user} />
      </div>

      {roles.length > 0 && (
        <ul className="text-theme-xs space-y-0.5">
          {roles.map((role) => (
            <li key={role}>{role}</li>
          ))}
        </ul>
      )}

      {user.tenantOrganizations.length > 0 && (
        <div className="text-theme-xs space-y-1">
          <p>{t("users.tenantOf")}</p>
          <ul className="flex flex-wrap gap-x-3 gap-y-1">
            {user.tenantOrganizations.map((tenancy) => (
              <li
                key={tenancy.organizationId}
                className="inline-flex items-center gap-1.5 text-gray-800 dark:text-white/90"
              >
                {tenancy.organizationName}
                <Badge
                  size="sm"
                  color={tenancy.hasActiveLease ? "success" : "light"}
                >
                  {tenancy.hasActiveLease
                    ? t("users.renting")
                    : t("users.notRenting")}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-theme-xs">
        {t("users.lastLoginValue", { date: formatDate(user.lastLoginAt) })}
      </p>

      {canManage && (
        <MobileCardActions>
          <button
            type="button"
            aria-label={t("users.editItem", { name: user.fullName })}
            onClick={() => onEdit(user)}
            className={mobileCardActionClassName("primary")}
          >
            <SquarePen className="h-4 w-4" aria-hidden />
            {t("common.actions.edit")}
          </button>
          <button
            type="button"
            aria-label={t("users.deleteItem", { name: user.fullName })}
            onClick={() => onDelete(user)}
            className={mobileCardActionClassName("danger")}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            {t("common.actions.delete")}
          </button>
        </MobileCardActions>
      )}
    </div>
  );
};

export function UsersTable({
  users,
  isLoading,
  isFetching = false,
  hasError = false,
  sortBy,
  sortOrder,
  onSortChange,
  onEdit,
  onDelete,
  currentUserId,
}: UsersTableProps) {
  const t = useTranslations();
  const formatDate = useFormatDate();

  const columns: SortableColumn<User>[] = [
    {
      label: t("users.user"),
      field: "fullName",
      render: (user) => {
        const contacts = [user.email, user.phone].filter(Boolean);

        return (
          <div>
            <p className="font-medium text-gray-800 dark:text-white/90">
              {user.fullName}
            </p>
            {contacts.length > 0 && (
              <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                {contacts.join(" · ")}
              </p>
            )}
          </div>
        );
      },
    },
    {
      label: t("users.roles"),
      render: (user) =>
        !user.platformRole && user.organizations.length === 0 ? (
          "—"
        ) : (
          <ul className="flex flex-col items-start gap-1">
            {user.platformRole && <li>{user.platformRole.name}</li>}
            {user.organizations.map((membership) => (
              <li key={membership.organizationId}>
                {membership.organizationName} - {membership.roleName}
              </li>
            ))}
          </ul>
        ),
    },
    {
      label: t("users.tenantOf"),
      render: (user) =>
        user.tenantOrganizations.length === 0 ? (
          "—"
        ) : (
          <ul className="grid grid-cols-[auto_auto] items-center justify-start gap-x-3 gap-y-1">
            {user.tenantOrganizations.map((tenancy) => (
              <li key={tenancy.organizationId} className="contents">
                <span>{tenancy.organizationName}</span>
                <span>
                  <Badge
                    size="sm"
                    color={tenancy.hasActiveLease ? "success" : "light"}
                  >
                    {tenancy.hasActiveLease
                      ? t("users.renting")
                      : t("users.notRenting")}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        ),
    },
    {
      label: t("common.fields.status"),
      render: (user) => <StatusBadge user={user} />,
    },
    {
      label: t("users.lastLogin"),
      field: "lastLoginAt",
      render: (user) => formatDate(user.lastLoginAt),
    },
    {
      label: t("common.fields.createdAt"),
      field: "createdAt",
      render: (user) => formatDate(user.createdAt),
    },
    {
      label: t("common.fields.actions"),
      render: (user) => {
        const isCurrentUserLoaded = currentUserId !== undefined;
        const isSelf = user.id === currentUserId;
        const isDisabled = !isCurrentUserLoaded || isSelf;

        return (
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={t("users.edit")}
              title={
                !isCurrentUserLoaded
                  ? t("users.loadingSelf")
                  : isSelf
                    ? t("users.cannotEditSelf")
                    : undefined
              }
              disabled={isDisabled}
              onClick={() => onEdit(user)}
              className="text-brand-500 hover:text-brand-600 disabled:hover:text-brand-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SquarePen className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={t("users.delete")}
              title={
                !isCurrentUserLoaded
                  ? t("users.loadingSelf")
                  : isSelf
                    ? t("users.cannotDeleteSelf")
                    : undefined
              }
              disabled={isDisabled}
              onClick={() => onDelete(user)}
              className="text-error-500 hover:text-error-600 disabled:hover:text-error-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-5 w-5" aria-hidden />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <SortableDataTable
      columns={columns}
      rows={users}
      rowKey={(user) => user.id}
      isLoading={isLoading}
      isFetching={isFetching}
      hasError={hasError}
      sortBy={sortBy}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={t("users.none")}
      minWidthClassName="min-w-[1000px]"
      renderMobileCard={(user) => (
        <UserCard
          user={user}
          canManage={currentUserId !== undefined && user.id !== currentUserId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    />
  );
}
