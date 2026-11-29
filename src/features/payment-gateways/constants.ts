export const PaymentGateway = {
  VnPay: "vnPay",
} as const;

export type PaymentGateway =
  (typeof PaymentGateway)[keyof typeof PaymentGateway];

export const PAYMENT_GATEWAYS = Object.values(PaymentGateway);

export const PAYMENT_GATEWAY_LABELS: Record<PaymentGateway, string> = {
  [PaymentGateway.VnPay]: "VNPay",
};

export const MERCHANT_CODE_MAX_LENGTH = 50;
export const GATEWAY_SECRET_MAX_LENGTH = 256;

export const VnPayResponseCode = {
  Success: "00",
  CancelledByCustomer: "24",
} as const;

export type VnPayResponseCode =
  (typeof VnPayResponseCode)[keyof typeof VnPayResponseCode];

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
