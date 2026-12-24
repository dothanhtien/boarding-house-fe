export const DepositReturnStatus = {
  Pending: "pending",
  Completed: "completed",
  Cancelled: "cancelled",
} as const;

export type DepositReturnStatus =
  (typeof DepositReturnStatus)[keyof typeof DepositReturnStatus];

export const DEPOSIT_RETURN_STATUS_OPTIONS: {
  value: DepositReturnStatus;
  label: string;
}[] = [
  { value: DepositReturnStatus.Pending, label: "Pending" },
  { value: DepositReturnStatus.Completed, label: "Completed" },
  { value: DepositReturnStatus.Cancelled, label: "Cancelled" },
];

export const DEPOSIT_RETURN_STATUS_LABELS = Object.fromEntries(
  DEPOSIT_RETURN_STATUS_OPTIONS.map((option) => [option.value, option.label]),
) as Record<DepositReturnStatus, string>;

export const DepositReturnsTab = {
  Returns: "returns",
  Awaiting: "awaiting",
} as const;

export type DepositReturnsTab =
  (typeof DepositReturnsTab)[keyof typeof DepositReturnsTab];

export const DEDUCTION_REASON_MAX_LENGTH = 1000;
export const DEPOSIT_RETURN_NOTE_MAX_LENGTH = 2000;
