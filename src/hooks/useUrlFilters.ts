"use client";

import { useSearchParams } from "next/navigation";
import { replaceUrlKeeping } from "@/utils/urlQuery";

// No `page`: changing a filter goes back to the first page
const KEPT_KEYS = ["search", "sortBy", "sortOrder"];

interface UseUrlFiltersOptions<T extends object> {
  parse: (query: URLSearchParams) => T;
  toHref: (filters: T) => string;
}

export function useUrlFilters<T extends object>({
  parse,
  toHref,
}: UseUrlFiltersOptions<T>) {
  const filters = parse(useSearchParams());

  const updateFilters = (changes: Partial<T>) => {
    const current = parse(new URLSearchParams(window.location.search));
    replaceUrlKeeping(toHref({ ...current, ...changes }), KEPT_KEYS);
  };

  return [filters, updateFilters] as const;
}
