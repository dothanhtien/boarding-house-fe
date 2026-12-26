import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HttpStatus } from "@/enums/httpStatus";
import { ApiError } from "@/lib/axios";
import { invoiceKeys } from "@/features/invoices/queries";
import { invalidateSystemTasks } from "@/features/tasks/queries";
import { utilityReadingsApi } from "./api";
import { UtilityReadingType } from "./constants";
import { utilityReadingKeys } from "./queries";
import {
  MeterReadingSuggestion,
  RecognizeMeterReadingPayload,
  RecordRoomUtilityReadingsPayload,
  UtilityReadingRoomMeters,
} from "./types";

export function useRecordRoomUtilityReadings() {
  const queryClient = useQueryClient();

  return useMutation<
    UtilityReadingRoomMeters,
    ApiError,
    { roomId: string; payload: RecordRoomUtilityReadingsPayload }
  >({
    mutationFn: ({ roomId, payload }) =>
      utilityReadingsApi.recordRoomReadings(roomId, payload),
    async onSuccess(data, { roomId, payload }) {
      invalidateSystemTasks(queryClient);
      queryClient.invalidateQueries({
        queryKey: utilityReadingKeys.leaseReadingsAll(),
      });
      if (payload.type !== UtilityReadingType.Periodic) {
        queryClient.invalidateQueries({
          queryKey: utilityReadingKeys.roomMetersOfRoom(roomId),
        });
        queryClient.invalidateQueries({
          queryKey: utilityReadingKeys.roomLists(),
        });
        queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
        return;
      }

      const roomMetersKey = utilityReadingKeys.roomMeters(
        roomId,
        payload.readingMonth,
      );
      await queryClient.cancelQueries({ queryKey: roomMetersKey, exact: true });
      queryClient.invalidateQueries({
        queryKey: utilityReadingKeys.roomMetersAll(),
        refetchType: "none",
      });
      queryClient.setQueryData(roomMetersKey, data);
      queryClient.invalidateQueries({
        queryKey: utilityReadingKeys.roomLists(),
      });
    },
    onError(error, { roomId, payload }) {
      if (
        error.status === null &&
        payload.type !== UtilityReadingType.Periodic
      ) {
        queryClient.invalidateQueries({
          queryKey: utilityReadingKeys.roomMetersOfRoom(roomId),
        });
        queryClient.invalidateQueries({
          queryKey: utilityReadingKeys.leaseReadingsAll(),
        });
        return;
      }
      if (error.status === HttpStatus.Conflict) {
        queryClient.invalidateQueries({
          queryKey:
            payload.type === UtilityReadingType.Periodic
              ? utilityReadingKeys.roomMeters(roomId, payload.readingMonth)
              : utilityReadingKeys.roomMetersOfRoom(roomId),
        });
      }
    },
  });
}

export function useRecognizeMeterReading(roomId: string) {
  return useMutation<
    MeterReadingSuggestion,
    ApiError,
    RecognizeMeterReadingPayload
  >({
    mutationFn: (payload) =>
      utilityReadingsApi.recognizeReading(roomId, payload),
  });
}

export function useDeleteUtilityReading() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, { roomId: string; readingId: string }>({
    mutationFn: ({ roomId, readingId }) =>
      utilityReadingsApi.deleteReading(roomId, readingId),
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: utilityReadingKeys.all });
      invalidateSystemTasks(queryClient);
    },
    onError(error) {
      if (error.status === HttpStatus.Conflict) {
        queryClient.invalidateQueries({ queryKey: utilityReadingKeys.all });
      }
    },
  });
}
