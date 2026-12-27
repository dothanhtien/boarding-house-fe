"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSearchParamsChange } from "./useSearchParamsChange";

interface UseUrlFiltersOptions<T extends object> {
  parse: (query: URLSearchParams) => T;
  toHref: (filters: T) => string;
  onChange?: () => void;
}

export function useUrlFilters<T extends object>({
  parse,
  toHref,
  onChange,
}: UseUrlFiltersOptions<T>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() => parse(searchParams));

  useSearchParamsChange((query) => {
    const next = parse(query);
    if (toHref(next) === toHref(filters)) return;
    setFilters(next);
    onChange?.();
  });

  const updateFilters = (changes: Partial<T>) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    onChange?.();
    router.replace(toHref(next), { scroll: false });
  };

  return [filters, updateFilters] as const;
}
