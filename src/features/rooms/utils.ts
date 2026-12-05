import { ROOM_CATEGORY_OPTIONS, ROOM_STATUS_OPTIONS } from "./constants";
import type { RoomCategory, RoomStatus } from "./types";

export const isRoomStatus = (value: string | null): value is RoomStatus =>
  ROOM_STATUS_OPTIONS.some((option) => option.value === value);

export const isRoomCategory = (value: string | null): value is RoomCategory =>
  ROOM_CATEGORY_OPTIONS.some((option) => option.value === value);

export const parseRoomListQuery = (query: URLSearchParams) => {
  const status = query.get("status");
  const category = query.get("category");
  return {
    propertyId: query.get("propertyId") ?? "",
    status: isRoomStatus(status) ? status : "",
    category: isRoomCategory(category) ? category : "",
  } as const;
};
