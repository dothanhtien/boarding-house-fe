"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export function useSearchParamsChange(
  onChange: (query: URLSearchParams) => void,
) {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const [syncedQuery, setSyncedQuery] = useState(queryString);

  if (queryString !== syncedQuery) {
    setSyncedQuery(queryString);
    onChange(new URLSearchParams(queryString));
  }

  return searchParams;
}
