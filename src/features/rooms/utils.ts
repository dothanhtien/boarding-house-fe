import { ROOM_CATEGORIES, RoomStatus } from "./constants";
import type { RoomCategory } from "./types";

export const isRoomStatus = (value: string | null): value is RoomStatus =>
  Object.values<unknown>(RoomStatus).includes(value);

export const isRoomCategory = (value: string | null): value is RoomCategory =>
  (ROOM_CATEGORIES as (string | null)[]).includes(value);

export const parseRoomListQuery = (query: URLSearchParams) => {
  const status = query.get("status");
  const category = query.get("category");
  return {
    propertyId: query.get("propertyId") ?? "",
    status: isRoomStatus(status) ? status : "",
    category: isRoomCategory(category) ? category : "",
  } as const;
};
