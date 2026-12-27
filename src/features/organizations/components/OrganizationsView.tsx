"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Pagination from "@/components/tables/Pagination";
import { useOrganizations } from "@/features/organizations/queries";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { OrganizationsTable } from "@/features/organizations/components/OrganizationsTable";
import { CreateOrganizationModal } from "@/features/organizations/components/CreateOrganizationModal";
import { DeleteOrganizationDialog } from "@/features/organizations/components/DeleteOrganizationDialog";
import { useModal } from "@/hooks/useModal";
import { useUserRole } from "@/hooks/useUserRole";
import { canCreateOrDeleteOrganizations } from "@/features/organizations/utils";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import Button from "@/components/ui/button/Button";
import { PlusIcon } from "@/icons";
import type { Organization } from "@/features/organizations/types";

const PAGE_SIZE = 20;

export function OrganizationsView() {
  const t = useTranslations("organizations");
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
  const [deletingOrg, setDeletingOrg] = useState<Organization | null>(null);
  const { platformRoleSlug } = useUserRole();
  const canManage = canCreateOrDeleteOrganizations(platformRoleSlug);

  const { data, isLoading, isFetching, error, refetch } = useOrganizations({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    sortBy,
    sortOrder,
  });

  useClampPage(page, isFetching ? undefined : data?.totalPages);

  function handleOrganizationDeleted() {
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

          {canManage && (
            <Button size="sm" startIcon={<PlusIcon />} onClick={openModal}>
              {t("add")}
            </Button>
          )}
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <OrganizationsTable
          organizations={data?.items ?? []}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={handleSortChange}
          onDelete={canManage ? setDeletingOrg : undefined}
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

      {canManage && (
        <CreateOrganizationModal isOpen={isOpen} onClose={closeModal} />
      )}

      {deletingOrg && (
        <DeleteOrganizationDialog
          organization={deletingOrg}
          onClose={() => setDeletingOrg(null)}
          onDeleted={handleOrganizationDeleted}
        />
      )}
    </div>
  );
}
