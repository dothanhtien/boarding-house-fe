import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { depositReturnsApi } from "./api";
import type { GetDepositReturnsParams } from "./types";

export const depositReturnKeys = {
  all: ["deposit-returns"] as const,
  lists: () => [...depositReturnKeys.all, "list"] as const,
  list: (params: GetDepositReturnsParams) =>
    [...depositReturnKeys.lists(), params] as const,
  detail: (id: string) => [...depositReturnKeys.all, "detail", id] as const,
};

export function useDepositReturns(
  params: GetDepositReturnsParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: depositReturnKeys.list(params),
    queryFn: ({ signal }) =>
      depositReturnsApi.getDepositReturns(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useDepositReturn(
  id: string,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: depositReturnKeys.detail(id),
    queryFn: ({ signal }) => depositReturnsApi.getDepositReturn(id, signal),
    enabled: (options.enabled ?? true) && !!id,
  });
}
