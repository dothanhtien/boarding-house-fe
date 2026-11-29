export const OnlinePaymentReturnState = {
  Confirming: "confirming",
  Confirmed: "confirmed",
  Cancelled: "cancelled",
  Failed: "failed",
  Delayed: "delayed",
} as const;

export type OnlinePaymentReturnState =
  (typeof OnlinePaymentReturnState)[keyof typeof OnlinePaymentReturnState];

/** What the gateway's redirect says about the payment, read from its query. */
export const GatewayReturnResult = {
  Success: "success",
  Cancelled: "cancelled",
  Failed: "failed",
  /** The gateway has no result yet (e.g. MoMo `7000`); wait for its callback. */
  Processing: "processing",
} as const;

export type GatewayReturnResult =
  (typeof GatewayReturnResult)[keyof typeof GatewayReturnResult];
