export const OnlinePaymentReturnState = {
  Confirming: "confirming",
  Confirmed: "confirmed",
  Cancelled: "cancelled",
  Failed: "failed",
  Delayed: "delayed",
} as const;

export type OnlinePaymentReturnState =
  (typeof OnlinePaymentReturnState)[keyof typeof OnlinePaymentReturnState];
