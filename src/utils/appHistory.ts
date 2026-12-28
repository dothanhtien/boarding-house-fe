const PREVIOUS_PATH_KEY = "__previousPath";
const LIST_SEARCH_KEY = "__listSearch";

interface ListSearch {
  path: string;
  value: string;
}

let isGoingBack = false;

const getPreviousPathOf = (state: unknown): string | undefined =>
  (state as Record<string, string | undefined> | null)?.[PREVIOUS_PATH_KEY];

const getListSearchOf = (state: unknown): ListSearch | undefined =>
  (state as Record<string, ListSearch | undefined> | null)?.[LIST_SEARCH_KEY];

const listSearchListeners = new Set<() => void>();

// Deferred: Next.js writes the history while React commits, when state can't be updated
const notifyListSearch = () =>
  queueMicrotask(() => listSearchListeners.forEach((listener) => listener()));

// Older Safari and Firefox don't have the Navigation API.
// Must run before Next.js, which overwrites the history state on load.
export const trackAppHistory = () => {
  const { history } = window;
  const pushState = history.pushState.bind(history);
  const replaceState = history.replaceState.bind(history);

  history.pushState = (data, unused, url) => {
    pushState(
      {
        ...data,
        [PREVIOUS_PATH_KEY]: window.location.pathname,
        [LIST_SEARCH_KEY]: undefined,
      },
      unused,
      url,
    );
    notifyListSearch();
  };
  history.replaceState = (data, unused, url) => {
    const { href } = window.location;
    // `router.refresh()` rewrites the same URL without our keys
    const isSameUrl = new URL(url ?? href, href).href === href;
    replaceState(
      {
        ...(isSameUrl && { [LIST_SEARCH_KEY]: getListSearchOf(history.state) }),
        ...data,
        [PREVIOUS_PATH_KEY]: getPreviousPathOf(history.state),
      },
      unused,
      url,
    );
    notifyListSearch();
  };

  const handleLeft = () => {
    isGoingBack = false;
  };
  window.addEventListener("popstate", handleLeft);
  window.addEventListener("pagehide", handleLeft);
};

export const getPreviousAppPath = () => getPreviousPathOf(history.state);

// The search text may be a name, phone number or email, so it stays out of the URL.
// The path is checked because a new page first renders before its history entry exists.
export const getListSearch = (path: string) => {
  const search = getListSearchOf(history.state);
  return search?.path === path ? search.value : "";
};

export const setListSearch = (value: string) => {
  const search: ListSearch = { path: window.location.pathname, value };
  history.replaceState({ ...history.state, [LIST_SEARCH_KEY]: search }, "");
};

export const keepListSearch = () => ({
  [LIST_SEARCH_KEY]: getListSearchOf(history.state),
});

export const subscribeListSearch = (listener: () => void) => {
  listSearchListeners.add(listener);
  return () => {
    listSearchListeners.delete(listener);
  };
};

export const goBackOnce = (back: () => void) => {
  if (isGoingBack) return;
  isGoingBack = true;
  back();
};
