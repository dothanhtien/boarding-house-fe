export const UtilityReadingType = {
  Periodic: "periodic",
  MoveIn: "moveIn",
  MoveOut: "moveOut",
} as const;

export type UtilityReadingType =
  (typeof UtilityReadingType)[keyof typeof UtilityReadingType];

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

export const MeterReadingConfidence = {
  High: "high",
  Low: "low",
} as const;

export type MeterReadingConfidence =
  (typeof MeterReadingConfidence)[keyof typeof MeterReadingConfidence];

export const MeterReadingSuggestionIssue = {
  Unreadable: "unreadable",
  LowerThanPrevious: "lowerThanPrevious",
  MuchHigherThanPrevious: "muchHigherThanPrevious",
} as const;

export type MeterReadingSuggestionIssue =
  (typeof MeterReadingSuggestionIssue)[keyof typeof MeterReadingSuggestionIssue];
