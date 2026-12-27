import { keepListSearch } from "./appHistory";

export type QueryChanges = Record<string, string | number | undefined>;

const replaceUrl = (pathname: string, query: URLSearchParams) => {
  const search = query.toString();
  const next = search ? `${pathname}?${search}` : pathname;
  if (next === `${window.location.pathname}${window.location.search}`) return;
  window.history.replaceState(keepListSearch(), "", next);
};

// Reads `window.location`: `useSearchParams` is stale for a second change in the same tick
export const patchUrlQuery = (changes: QueryChanges) => {
  const query = new URLSearchParams(window.location.search);
  Object.entries(changes).forEach(([key, value]) => {
    if (value === undefined || value === "") query.delete(key);
    else query.set(key, String(value));
  });
  replaceUrl(window.location.pathname, query);
};

export const replaceUrlKeeping = (href: string, keptKeys: string[]) => {
  const url = new URL(href, window.location.origin);
  const current = new URLSearchParams(window.location.search);
  keptKeys.forEach((key) => {
    const value = current.get(key);
    if (value) url.searchParams.set(key, value);
  });
  replaceUrl(url.pathname, url.searchParams);
};

export const parsePage = (value: string | null) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};
