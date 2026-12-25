import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { leasesApi } from "./api";
import type { GetLeasesParams, Lease } from "./types";

export const leaseKeys = {
  all: ["leases"] as const,
  lists: () => [...leaseKeys.all, "list"] as const,
  list: (params: GetLeasesParams) => [...leaseKeys.lists(), params] as const,
  detail: (id: string) => [...leaseKeys.all, "detail", id] as const,
  statusHistories: (id: string) =>
    [...leaseKeys.detail(id), "status-histories"] as const,
};

export function useLeases(
  params: GetLeasesParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: leaseKeys.list(params),
    queryFn: ({ signal }) => leasesApi.getLeases(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useLease(id: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: leaseKeys.detail(id),
    queryFn: ({ signal }) => leasesApi.getLease(id, signal),
    enabled: options.enabled ?? true,
  });
}

export function useLeaseStatusHistories(id: string) {
  return useQuery({
    queryKey: leaseKeys.statusHistories(id),
    queryFn: ({ signal }) => leasesApi.getStatusHistories(id, signal),
  });
}

export const roomLeasesParams = (roomId: string): GetLeasesParams => ({
  roomId,
  pageSize: 100,
  sortBy: "startDate",
  sortOrder: "desc",
});

export function useLeaseRenewal(
  lease: Pick<Lease, "id" | "roomId">,
  options: { enabled?: boolean } = {},
) {
  const query = useLeases(roomLeasesParams(lease.roomId), {
    enabled: (options.enabled ?? true) && !!lease.roomId,
  });
  return {
    ...query,
    renewal: query.data?.items.find(
      (item) => item.previousLeaseId === lease.id,
    ),
  };
}

export function useIsLeaseRenewed(
  lease: Pick<Lease, "id" | "roomId"> | undefined,
  options: { enabled?: boolean } = {},
) {
  const { data, isLoading, isPlaceholderData } = useLeases(
    roomLeasesParams(lease?.roomId ?? ""),
    { enabled: (options.enabled ?? true) && !!lease?.roomId },
  );
  const isLoaded = !!data && !isPlaceholderData;
  const isRenewed =
    isLoaded && data.items.some((item) => item.previousLeaseId === lease?.id);
  const isKnown = isLoaded && (isRenewed || data.totalPages <= 1);

  return {
    isRenewed,
    isLoading: isLoading || isPlaceholderData,
    isKnown,
  };
}
