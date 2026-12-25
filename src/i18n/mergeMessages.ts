export type MessageTree = { [key: string]: string | MessageTree };

/** `translated` over `fallback`: a key missing from `translated` keeps the fallback text. */
export function mergeMessages(
  fallback: MessageTree,
  translated: MessageTree,
): MessageTree {
  const merged: MessageTree = { ...fallback };

  for (const [key, value] of Object.entries(translated)) {
    const base = merged[key];
    merged[key] =
      typeof value === "object" && typeof base === "object"
        ? mergeMessages(base, value)
        : value;
  }
  return merged;
}
