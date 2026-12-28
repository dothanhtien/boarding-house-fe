import type { AssetCondition } from "./types";

export const ASSET_CONDITIONS: AssetCondition[] = ["good", "damaged", "broken"];

export const MAX_PHOTOS_PER_CONDITION_ENTRY = 10;

export const SPLIT_DEFAULT_CONDITION: Record<AssetCondition, AssetCondition> = {
  good: "damaged",
  damaged: "broken",
  broken: "damaged",
};
