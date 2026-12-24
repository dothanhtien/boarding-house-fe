import { api } from "@/lib/axios";
import {
  GetLeaseUtilityReadingsParams,
  GetLeaseUtilityReadingsResponse,
  GetUtilityReadingRoomsParams,
  GetUtilityReadingRoomsResponse,
  RecordRoomUtilityReadingsPayload,
  UtilityReadingRoomMeters,
} from "./types";

export const utilityReadingsApi = {
  async getRooms(
    propertyId: string,
    params: GetUtilityReadingRoomsParams,
    signal?: AbortSignal,
  ): Promise<GetUtilityReadingRoomsResponse> {
    const res = await api.get<GetUtilityReadingRoomsResponse>(
      `/properties/${propertyId}/utility-readings/rooms`,
      { params, signal },
    );
    return res.data;
  },

  async getRoomMeters(
    roomId: string,
    readingMonth: string | undefined,
    signal?: AbortSignal,
  ): Promise<UtilityReadingRoomMeters> {
    const res = await api.get<UtilityReadingRoomMeters>(
      `/rooms/${roomId}/utility-readings/meters`,
      { params: readingMonth ? { readingMonth } : undefined, signal },
    );
    return res.data;
  },

  async recordRoomReadings(
    roomId: string,
    payload: RecordRoomUtilityReadingsPayload,
  ): Promise<UtilityReadingRoomMeters> {
    const res = await api.post<UtilityReadingRoomMeters>(
      `/rooms/${roomId}/utility-readings`,
      payload,
    );
    return res.data;
  },

  async getLeaseReadings(
    leaseId: string,
    params: GetLeaseUtilityReadingsParams,
    signal?: AbortSignal,
  ): Promise<GetLeaseUtilityReadingsResponse> {
    const res = await api.get<GetLeaseUtilityReadingsResponse>(
      `/leases/${leaseId}/utility-readings`,
      { params, signal },
    );
    return res.data;
  },

  async deleteReading(roomId: string, readingId: string): Promise<void> {
    await api.delete(`/rooms/${roomId}/utility-readings/${readingId}`);
  },
};
