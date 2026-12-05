"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { usePropertyLookup } from "@/features/properties/queries";
import {
  ROOM_CATEGORY_OPTIONS,
  ROOM_STATUS_OPTIONS,
} from "@/features/rooms/constants";
import { useRooms } from "@/features/rooms/queries";
import type { RoomCategory, RoomStatus } from "@/features/rooms/types";
import { parseRoomListQuery } from "@/features/rooms/utils";
import { useListPageState } from "@/hooks/useListPageState";
import { useSearchParamsChange } from "@/hooks/useSearchParamsChange";
import { PlusIcon } from "@/icons";
import { RoomsGrid } from "./RoomsGrid";

const PAGE_SIZE = 20;

export const RoomsView = () => {
  const { page, search, setSearch, handlePageChange, resetPage } =
    useListPageState();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [initialFilters] = useState(() => parseRoomListQuery(searchParams));
  const [propertyId, setPropertyId] = useState(initialFilters.propertyId);
  const [status, setStatus] = useState<RoomStatus | "">(initialFilters.status);
  const [category, setCategory] = useState<RoomCategory | "">(
    initialFilters.category,
  );

  const [searchResetKey, setSearchResetKey] = useState(0);

  useSearchParamsChange((query) => {
    const filters = parseRoomListQuery(query);
    setPropertyId(filters.propertyId);
    setStatus(filters.status);
    setCategory(filters.category);
    setSearch("");
    setSearchResetKey((key) => key + 1);
    resetPage();
  });

  const { data: properties = [], isSuccess: isPropertyLookupLoaded } =
    usePropertyLookup();

  if (
    isPropertyLookupLoaded &&
    propertyId &&
    !properties.some((property) => property.id === propertyId)
  ) {
    setPropertyId("");
  }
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

  const propertyNames = Object.fromEntries(
    properties.map((property) => [property.id, property.name]),
  );

  return (
    <div>
      <PageBreadcrumb pageTitle="Rooms" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="space-y-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <SearchInput
                key={searchResetKey}
                placeholder="Search by room number"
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
                Add room
              </Button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Label htmlFor="propertyFilter" className="sr-only">
                Property
              </Label>
              <Select
                id="propertyFilter"
                className="sm:w-52"
                options={properties.map((property) => ({
                  value: property.id,
                  label: property.name,
                }))}
                placeholder="All properties"
                value={propertyId}
                onChange={(value) => {
                  setPropertyId(value);
                  resetPage();
                }}
              />
              <Label htmlFor="statusFilter" className="sr-only">
                Status
              </Label>
              <Select
                id="statusFilter"
                className="sm:w-40"
                options={ROOM_STATUS_OPTIONS}
                placeholder="All statuses"
                value={status}
                onChange={(value) => {
                  setStatus(value as RoomStatus | "");
                  resetPage();
                }}
              />
              <Label htmlFor="categoryFilter" className="sr-only">
                Category
              </Label>
              <Select
                id="categoryFilter"
                className="sm:w-40"
                options={ROOM_CATEGORY_OPTIONS}
                placeholder="All categories"
                value={category}
                onChange={(value) => {
                  setCategory(value as RoomCategory | "");
                  resetPage();
                }}
              />
            </div>
          </div>

          {error && <p className="text-error-500 text-sm">{error.message}</p>}

          <RoomsGrid
            rooms={data?.items ?? []}
            propertyNames={propertyId ? undefined : propertyNames}
            getRoomHref={(room) =>
              ROUTES.roomDetail(room.id, { propertyId, status, category })
            }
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
    </div>
  );
};
