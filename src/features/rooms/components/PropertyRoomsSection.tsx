"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Pagination from "@/components/tables/Pagination";
import Button from "@/components/ui/button/Button";
import { SearchInput } from "@/components/ui/search-input/SearchInput";
import { ROUTES } from "@/config/routeDefinition";
import { useRooms } from "@/features/rooms/queries";
import { useListPageState } from "@/hooks/useListPageState";
import { RoomsGrid } from "./RoomsGrid";

const PAGE_SIZE = 8;

interface PropertyRoomsSectionProps {
  propertyId: string;
  canAddRoom: boolean;
}

export const PropertyRoomsSection: React.FC<PropertyRoomsSectionProps> = ({
  propertyId,
  canAddRoom,
}) => {
  const router = useRouter();
  const { page, search, setSearch, handlePageChange } = useListPageState();
  const { data, isLoading, isFetching, isPlaceholderData, error } = useRooms({
    propertyId,
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
    sortBy: "roomNumber",
    sortOrder: "asc",
  });

  const totalItems = data?.totalItems ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Rooms
          </h4>
          {data && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              ({totalItems})
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            placeholder="Search by room number"
            onSearchChange={setSearch}
          />
          {(totalItems > 0 || !!search) && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full shrink-0 whitespace-nowrap sm:w-auto"
              onClick={() => router.push(ROUTES.rooms({ propertyId }))}
            >
              Open in rooms list
            </Button>
          )}
          {canAddRoom && (
            <Button
              type="button"
              size="sm"
              className="w-full shrink-0 whitespace-nowrap sm:w-auto"
              startIcon={<Plus className="h-4 w-4" aria-hidden />}
              onClick={() => router.push(ROUTES.createPropertyRoom(propertyId))}
            >
              Add room
            </Button>
          )}
        </div>
      </div>

      {error && <p className="text-error-500 text-sm">{error.message}</p>}

      <RoomsGrid
        rooms={data?.items ?? []}
        isLoading={isLoading}
        isFetching={isFetching}
        hasError={!!error}
        getRoomHref={(room) => ROUTES.propertyRoomDetail(propertyId, room.id)}
        emptyMessage={
          search
            ? "No rooms match your search."
            : "This property has no rooms yet."
        }
      />

      {data && data.totalPages > 1 && (
        <Pagination
          currentPage={data.page}
          totalPages={data.totalPages}
          onPageChange={(nextPage) => {
            if (!isPlaceholderData) handlePageChange(nextPage, data.totalPages);
          }}
        />
      )}
    </div>
  );
};
