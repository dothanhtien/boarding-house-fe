"use client";

import { useEffect } from "react";
import { patchUrlQuery } from "@/utils/urlQuery";

export function useClampPage(page: number, totalPages: number | undefined) {
  const lastPage =
    totalPages === undefined ? undefined : Math.max(totalPages, 1);

  useEffect(() => {
    if (lastPage === undefined || page <= lastPage) return;
    patchUrlQuery({ page: lastPage > 1 ? lastPage : undefined });
  }, [page, lastPage]);
}
