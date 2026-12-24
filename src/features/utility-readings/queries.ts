import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { utilityReadingsApi } from "./api";
import {
  GetLeaseUtilityReadingsParams,
  GetUtilityReadingRoomsParams,
} from "./types";

export const utilityReadingKeys = {
  all: ["utility-readings"] as const,
  roomLists: () => [...utilityReadingKeys.all, "rooms"] as const,
  roomList: (propertyId: string, params: GetUtilityReadingRoomsParams) =>
    [...utilityReadingKeys.roomLists(), propertyId, params] as const,
  roomMetersAll: () => [...utilityReadingKeys.all, "meters"] as const,
  roomMetersOfRoom: (roomId: string) =>
    [...utilityReadingKeys.roomMetersAll(), roomId] as const,
  roomMeters: (roomId: string, readingMonth?: string) =>
    [
      ...utilityReadingKeys.roomMetersOfRoom(roomId),
      readingMonth ?? null,
    ] as const,
  leaseReadingsAll: () => [...utilityReadingKeys.all, "lease"] as const,
  leaseReadings: (leaseId: string, params: GetLeaseUtilityReadingsParams) =>
    [...utilityReadingKeys.leaseReadingsAll(), leaseId, params] as const,
};

export function useUtilityReadingRooms(
  propertyId: string,
  params: GetUtilityReadingRoomsParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: utilityReadingKeys.roomList(propertyId, params),
    queryFn: ({ signal }) =>
      utilityReadingsApi.getRooms(propertyId, params, signal),
    placeholderData: keepPreviousData,
    enabled: (options.enabled ?? true) && !!propertyId,
  });
}

export function useUtilityReadingRoomMeters(
  roomId: string,
  readingMonth?: string,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: utilityReadingKeys.roomMeters(roomId, readingMonth),
    queryFn: ({ signal }) =>
      utilityReadingsApi.getRoomMeters(roomId, readingMonth, signal),
    enabled: (options.enabled ?? true) && !!roomId,
  });
}

export function useLeaseUtilityReadings(
  leaseId: string,
  params: GetLeaseUtilityReadingsParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: utilityReadingKeys.leaseReadings(leaseId, params),
    queryFn: ({ signal }) =>
      utilityReadingsApi.getLeaseReadings(leaseId, params, signal),
    placeholderData: keepPreviousData,
    enabled: (options.enabled ?? true) && !!leaseId,
  });
}
