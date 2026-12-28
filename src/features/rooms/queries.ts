import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { roomsApi } from "./api";
import { GetRoomsParams } from "./types";

export const roomKeys = {
  all: ["rooms"] as const,
  lists: () => [...roomKeys.all, "list"] as const,
  list: (params: GetRoomsParams) => [...roomKeys.lists(), params] as const,
  allOfProperty: (propertyId: string) =>
    [...roomKeys.lists(), "all", propertyId] as const,
  detail: (id: string) => [...roomKeys.all, "detail", id] as const,
};

export function useRooms(
  params: GetRoomsParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: roomKeys.list(params),
    queryFn: ({ signal }) => roomsApi.getRooms(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useAllRoomsOfProperty(
  propertyId: string,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: roomKeys.allOfProperty(propertyId),
    queryFn: ({ signal }) =>
      roomsApi.getAllRooms({ propertyId, sortBy: "roomNumber" }, signal),
    enabled: (options.enabled ?? true) && !!propertyId,
  });
}

export function useRoom(id: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: roomKeys.detail(id),
    queryFn: ({ signal }) => roomsApi.getRoom(id, signal),
    enabled: options.enabled ?? true,
  });
}
