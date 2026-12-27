"use client";

import { useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  getListSearch,
  setListSearch,
  subscribeListSearch,
} from "@/utils/appHistory";
import { parsePage, patchUrlQuery } from "@/utils/urlQuery";

type SortOrder = "asc" | "desc";

interface InitialSort {
  sortBy: string;
  sortOrder: SortOrder;
}

const toPageParam = (page: number) => (page > 1 ? page : undefined);

export function useListPageState(initialSort?: InitialSort) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const search = useSyncExternalStore(
    subscribeListSearch,
    () => getListSearch(pathname),
    () => "",
  );
  const urlSortBy = searchParams.get("sortBy");
  const sortBy = urlSortBy ?? initialSort?.sortBy;
  const sortOrder: SortOrder | undefined = urlSortBy
    ? searchParams.get("sortOrder") === "desc"
      ? "desc"
      : "asc"
    : initialSort?.sortOrder;

  function setSearch(value: string) {
    patchUrlQuery({ page: undefined });
    setListSearch(value);
  }

  function handleSortChange(field: string) {
    patchUrlQuery({
      sortBy: field,
      sortOrder: sortBy === field && sortOrder === "asc" ? "desc" : "asc",
      page: undefined,
    });
  }

  function handlePageChange(nextPage: number, totalPages: number) {
    patchUrlQuery({
      page: toPageParam(Math.min(Math.max(nextPage, 1), totalPages)),
    });
  }

  function handleItemDeleted(remainingOnPage: number, refetch?: () => void) {
    if (page > 1 && remainingOnPage === 1) {
      patchUrlQuery({ page: toPageParam(page - 1) });
    } else {
      refetch?.();
    }
  }

  return {
    page,
    search,
    sortBy,
    sortOrder,
    setSearch,
    handleSortChange,
    handlePageChange,
    handleItemDeleted,
  };
}
