const PREVIOUS_PATH_KEY = "__previousPath";

let isGoingBack = false;

const getPreviousPathOf = (state: unknown): string | undefined =>
  (state as Record<string, string | undefined> | null)?.[PREVIOUS_PATH_KEY];

// Older Safari and Firefox don't have the Navigation API.
// Must run before Next.js, which overwrites the history state on load.
export const trackAppHistory = () => {
  const { history } = window;
  const pushState = history.pushState.bind(history);
  const replaceState = history.replaceState.bind(history);

  history.pushState = (data, unused, url) =>
    pushState(
      { ...data, [PREVIOUS_PATH_KEY]: window.location.pathname },
      unused,
      url,
    );
  history.replaceState = (data, unused, url) =>
    replaceState(
      { ...data, [PREVIOUS_PATH_KEY]: getPreviousPathOf(history.state) },
      unused,
      url,
    );

  const handleLeft = () => {
    isGoingBack = false;
  };
  window.addEventListener("popstate", handleLeft);
  window.addEventListener("pagehide", handleLeft);
};

export const getPreviousAppPath = () => getPreviousPathOf(history.state);

export const goBackOnce = (back: () => void) => {
  if (isGoingBack) return;
  isGoingBack = true;
  back();
};
