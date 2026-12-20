export const UtilityReadingType = {
  Periodic: "periodic",
  MoveIn: "moveIn",
  MoveOut: "moveOut",
} as const;

export type UtilityReadingType =
  (typeof UtilityReadingType)[keyof typeof UtilityReadingType];

export const UTILITY_READING_TYPE_LABELS: Record<UtilityReadingType, string> = {
  [UtilityReadingType.Periodic]: "Monthly",
  [UtilityReadingType.MoveIn]: "Move-in",
  [UtilityReadingType.MoveOut]: "Move-out",
};

export const UtilityReadingRoomStatus = {
  Pending: "pending",
  Partial: "partial",
  Recorded: "recorded",
  NoMeters: "noMeters",
  Blocked: "blocked",
} as const;

export type UtilityReadingRoomStatus =
  (typeof UtilityReadingRoomStatus)[keyof typeof UtilityReadingRoomStatus];

export const READING_MONTH_DEFAULT_SWITCH_DAY = 20;

export const READING_MONTH_LOOKBACK = 12;

export const MeterCellState = {
  Recorded: "recorded",
  Superseded: "superseded",
  Blocked: "blocked",
  First: "first",
  Editable: "editable",
} as const;

export type MeterCellState =
  (typeof MeterCellState)[keyof typeof MeterCellState];
