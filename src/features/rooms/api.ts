import { api } from "@/lib/axios";
import {
  CreateRoomPayload,
  Room,
  GetRoomsParams,
  GetRoomsResponse,
  RoomDetails,
  UpdateRoomPayload,
} from "./types";

export const roomsApi = {
  async getRooms(
    params: GetRoomsParams,
    signal?: AbortSignal,
  ): Promise<GetRoomsResponse> {
    const res = await api.get<GetRoomsResponse>("/rooms", { params, signal });
    return res.data;
  },

  async getAllRooms(
    params: Omit<GetRoomsParams, "page" | "pageSize">,
    signal?: AbortSignal,
  ): Promise<Room[]> {
    const pageSize = 100;
    const first = await roomsApi.getRooms(
      { ...params, page: 1, pageSize },
      signal,
    );
    const rest = await Promise.all(
      Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, i) =>
        roomsApi.getRooms({ ...params, page: i + 2, pageSize }, signal),
      ),
    );
    return [first, ...rest].flatMap((result) => result.items);
  },

  async getRoom(id: string, signal?: AbortSignal): Promise<RoomDetails> {
    const res = await api.get<RoomDetails>(`/rooms/${id}`, { signal });
    return res.data;
  },

  async createRoom(payload: CreateRoomPayload): Promise<RoomDetails> {
    const res = await api.post<RoomDetails>("/rooms", payload);
    return res.data;
  },

  async updateRoom(
    id: string,
    payload: UpdateRoomPayload,
  ): Promise<RoomDetails> {
    const res = await api.patch<RoomDetails>(`/rooms/${id}`, payload);
    return res.data;
  },

  async deleteRoom(id: string): Promise<void> {
    await api.delete(`/rooms/${id}`);
  },
};
