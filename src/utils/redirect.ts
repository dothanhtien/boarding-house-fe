export function getSafeRedirect(redirect: string | null): string {
  if (!redirect?.startsWith("/")) return "/";

  try {
    const url = new URL(redirect, window.location.origin);
    return url.origin === window.location.origin ? url.href : "/";
  } catch {
    return "/";
  }
}
