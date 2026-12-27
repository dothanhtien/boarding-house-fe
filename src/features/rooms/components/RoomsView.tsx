"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { usePropertyLookup } from "@/features/properties/queries";
import { ROOM_CATEGORIES, RoomStatus } from "@/features/rooms/constants";
import { useRooms } from "@/features/rooms/queries";
import type { RoomCategory } from "@/features/rooms/types";
import { parseRoomListQuery } from "@/features/rooms/utils";
import { useClampPage } from "@/hooks/useClampPage";
import { useListPageState } from "@/hooks/useListPageState";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { PlusIcon } from "@/icons";
import { RoomsGrid } from "./RoomsGrid";

const PAGE_SIZE = 20;

export const RoomsView = () => {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const { page, search, setSearch, handlePageChange } = useListPageState();
  const router = useRouter();
  const [{ propertyId: urlPropertyId, status, category }, updateFilters] =
    useUrlFilters({ parse: parseRoomListQuery, toHref: ROUTES.rooms });

  const { data: properties = [], isSuccess: isPropertyLookupLoaded } =
    usePropertyLookup();

  const isUnknownProperty =
    isPropertyLookupLoaded &&
    !properties.some((property) => property.id === urlPropertyId);
  const propertyId = isUnknownProperty ? "" : urlPropertyId;

  const { data, isLoading, isFetching, isPlaceholderData, error } = useRooms({
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    propertyId: propertyId || undefined,
    roomStatus: status || undefined,
    roomCategory: category || undefined,
    sortBy: "roomNumber",
    sortOrder: "asc",
  });

  useClampPage(page, isFetching ? undefined : data?.totalPages);

  const propertyNames = Object.fromEntries(
    properties.map((property) => [property.id, property.name]),
  );

  return (
    <div>
      <PageTitle title={t("rooms.title")} />

      <div className="space-y-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              placeholder={t("rooms.searchPlaceholder")}
              value={search}
              onSearchChange={setSearch}
            />

            <Button
              size="sm"
              startIcon={<PlusIcon />}
              onClick={() =>
                router.push(
                  ROUTES.createRoom({ propertyId: propertyId || undefined }),
                )
              }
            >
              {t("rooms.add")}
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Label htmlFor="propertyFilter" className="sr-only">
              {t("common.fields.property")}
            </Label>
            <Select
              id="propertyFilter"
              className="sm:w-52"
              options={properties.map((property) => ({
                value: property.id,
                label: property.name,
              }))}
              placeholder={t("common.allProperties")}
              value={propertyId}
              onChange={(value) => updateFilters({ propertyId: value })}
            />
            <Label htmlFor="statusFilter" className="sr-only">
              {t("common.fields.status")}
            </Label>
            <Select
              id="statusFilter"
              className="sm:w-40"
              options={Object.values(RoomStatus).map((value) => ({
                value,
                label: t(`rooms.status.${value}`),
              }))}
              placeholder={t("common.allStatuses")}
              value={status}
              onChange={(value) =>
                updateFilters({ status: value as RoomStatus | "" })
              }
            />
            <Label htmlFor="categoryFilter" className="sr-only">
              {t("rooms.categoryLabel")}
            </Label>
            <Select
              id="categoryFilter"
              className="sm:w-40"
              options={ROOM_CATEGORIES.map((value) => ({
                value,
                label: t(`rooms.category.${value}`),
              }))}
              placeholder={t("rooms.allCategories")}
              value={category}
              onChange={(value) =>
                updateFilters({ category: value as RoomCategory | "" })
              }
            />
          </div>
        </div>

        {error && (
          <p className="text-error-500 text-sm">
            {localizeApiError(error).message}
          </p>
        )}

        <RoomsGrid
          rooms={data?.items ?? []}
          propertyNames={propertyId ? undefined : propertyNames}
          getRoomHref={(room) => ROUTES.roomDetail(room.id)}
          isLoading={isLoading}
          isFetching={isFetching}
          hasError={!!error}
        />

        {data && data.totalPages > 1 && (
          <Pagination
            currentPage={data.page}
            totalPages={data.totalPages}
            onPageChange={(nextPage) => {
              if (!isPlaceholderData) {
                handlePageChange(nextPage, data.totalPages);
              }
            }}
          />
        )}
      </div>
    </div>
  );
};
