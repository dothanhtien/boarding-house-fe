export const DepositReturnStatus = {
  Pending: "pending",
  Completed: "completed",
  Cancelled: "cancelled",
} as const;

export type DepositReturnStatus =
  (typeof DepositReturnStatus)[keyof typeof DepositReturnStatus];

export const DepositReturnsTab = {
  Returns: "returns",
  Awaiting: "awaiting",
} as const;

export type DepositReturnsTab =
  (typeof DepositReturnsTab)[keyof typeof DepositReturnsTab];

export const DEDUCTION_REASON_MAX_LENGTH = 1000;
export const DEPOSIT_RETURN_NOTE_MAX_LENGTH = 2000;
