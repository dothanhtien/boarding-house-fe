export const PaymentGateway = {
  VnPay: "vnPay",
  Momo: "momo",
} as const;

export type PaymentGateway =
  (typeof PaymentGateway)[keyof typeof PaymentGateway];

export const PAYMENT_GATEWAYS = Object.values(PaymentGateway);

export const PAYMENT_GATEWAY_LABELS: Record<PaymentGateway, string> = {
  [PaymentGateway.VnPay]: "VNPay",
  [PaymentGateway.Momo]: "MoMo",
};

export const MERCHANT_CODE_MAX_LENGTH = 50;
export const GATEWAY_ACCESS_KEY_MAX_LENGTH = 100;
export const GATEWAY_SECRET_MAX_LENGTH = 256;

export const VnPayResponseCode = {
  Success: "00",
  CancelledByCustomer: "24",
} as const;

export type VnPayResponseCode =
  (typeof VnPayResponseCode)[keyof typeof VnPayResponseCode];

export const MoMoResultCode = {
  Success: "0",
  /** The tenant declined the payment in the MoMo app / page. */
  CancelledByCustomer: "1006",
} as const;

export type MoMoResultCode =
  (typeof MoMoResultCode)[keyof typeof MoMoResultCode];

/** MoMo codes that mean "no result yet" (the backend keeps the payment pending). */
export const MOMO_IN_PROGRESS_RESULT_CODES: readonly string[] = [
  "1000",
  "7000",
  "7002",
  "8000",
  "9000",
];

export const GatewayCallbackOutcome = {
  Received: "received",
  AlreadyProcessed: "alreadyProcessed",
  PaymentNotFound: "paymentNotFound",
  InvalidAmount: "invalidAmount",
  InvalidSignature: "invalidSignature",
  Error: "error",
} as const;

export type GatewayCallbackOutcome =
  (typeof GatewayCallbackOutcome)[keyof typeof GatewayCallbackOutcome];
