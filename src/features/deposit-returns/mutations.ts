import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { leaseKeys } from "@/features/leases/queries";
import type { ApiError } from "@/lib/axios";
import { depositReturnsApi } from "./api";
import { depositReturnKeys } from "./queries";
import type {
  CompleteDepositReturnPayload,
  CreateDepositReturnPayload,
  DepositReturn,
  DepositReturnDetail,
  UpdateDepositReturnPayload,
} from "./types";

export function invalidateAfterDepositReturnChange(
  queryClient: QueryClient,
  leaseId: string,
) {
  queryClient.invalidateQueries({ queryKey: depositReturnKeys.all });
  queryClient.invalidateQueries({ queryKey: leaseKeys.detail(leaseId) });
  queryClient.invalidateQueries({ queryKey: leaseKeys.lists() });
}

function onDepositReturnChanged(
  queryClient: QueryClient,
  depositReturn: DepositReturnDetail,
) {
  queryClient.setQueryData(
    depositReturnKeys.detail(depositReturn.id),
    depositReturn,
  );
  invalidateAfterDepositReturnChange(queryClient, depositReturn.leaseId);
}

export function useCreateDepositReturn() {
  const queryClient = useQueryClient();

  return useMutation<
    DepositReturnDetail,
    ApiError,
    { leaseId: string; payload: CreateDepositReturnPayload }
  >({
    mutationFn: ({ leaseId, payload }) =>
      depositReturnsApi.createDepositReturn(leaseId, payload),
    onSuccess: (data) => onDepositReturnChanged(queryClient, data),
  });
}

export function useUpdateDepositReturn() {
  const queryClient = useQueryClient();

  return useMutation<
    DepositReturnDetail,
    ApiError,
    { depositReturn: DepositReturn; payload: UpdateDepositReturnPayload }
  >({
    mutationFn: ({ depositReturn, payload }) =>
      depositReturnsApi.updateDepositReturn(depositReturn.id, payload),
    onSuccess: (data) => onDepositReturnChanged(queryClient, data),
    onError: (_error, { depositReturn }) =>
      invalidateAfterDepositReturnChange(queryClient, depositReturn.leaseId),
  });
}

export function useCancelDepositReturn() {
  const queryClient = useQueryClient();

  return useMutation<DepositReturnDetail, ApiError, DepositReturn>({
    mutationFn: (depositReturn) =>
      depositReturnsApi.cancelDepositReturn(depositReturn.id),
    onSuccess: (data) => onDepositReturnChanged(queryClient, data),
    onError: (_error, depositReturn) =>
      invalidateAfterDepositReturnChange(queryClient, depositReturn.leaseId),
  });
}

export function useCompleteDepositReturn() {
  const queryClient = useQueryClient();

  return useMutation<
    DepositReturnDetail,
    ApiError,
    { depositReturn: DepositReturn; payload: CompleteDepositReturnPayload }
  >({
    mutationFn: ({ depositReturn, payload }) =>
      depositReturnsApi.completeDepositReturn(depositReturn.id, payload),
    onSuccess: (data) => onDepositReturnChanged(queryClient, data),
    onError: (_error, { depositReturn }) =>
      invalidateAfterDepositReturnChange(queryClient, depositReturn.leaseId),
  });
}
