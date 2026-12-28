"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Pagination from "@/components/tables/Pagination";
import { useUsers } from "@/features/users/queries";
import { useMe } from "@/features/auth/queries";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { UsersTable } from "@/features/users/components/UsersTable";
import { useModal } from "@/hooks/useModal";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import Button from "@/components/ui/button/Button";
import { PlusIcon } from "@/icons";
import { CreateUserModal } from "./CreateUserModal";
import { EditUserModal } from "./EditUserModal";
import { DeleteUserDialog } from "./DeleteUserDialog";
import { User } from "../types";

const PAGE_SIZE = 20;

export function UsersView() {
  const t = useTranslations("users");
  const localizeApiError = useLocalizeApiError();
  const {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
    handleItemDeleted,
  } = useListPageState();
  const { isOpen, openModal, closeModal } = useModal();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const { data: currentUser } = useMe();

  const { data, isLoading, isFetching, error, refetch } = useUsers({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    sortBy,
    sortOrder,
  });

  useClampPage(page, isFetching ? undefined : data?.totalPages);

  function handleUserDeleted() {
    handleItemDeleted(data?.items.length ?? 0, refetch);
  }

  return (
    <div>
      <PageTitle title={t("title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            placeholder={t("searchPlaceholder")}
            value={search}
            onSearchChange={setSearch}
          />

          <Button size="sm" startIcon={<PlusIcon />} onClick={openModal}>
            {t("add")}
          </Button>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <UsersTable
          users={data?.items ?? []}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onEdit={setEditingUser}
          onDelete={setDeletingUser}
          currentUserId={currentUser?.id}
        />

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) =>
              handlePageChange(nextPage, data.totalPages)
            }
          />
        )}
      </div>

      <CreateUserModal isOpen={isOpen} onClose={closeModal} />

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
        />
      )}

      {deletingUser && (
        <DeleteUserDialog
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onDeleted={handleUserDeleted}
        />
      )}
    </div>
  );
}
