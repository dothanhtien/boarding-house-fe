export const PaymentMethod = {
  Cash: "cash",
  BankTransfer: "bankTransfer",
  Momo: "momo",
  ZaloPay: "zaloPay",
  VnPay: "vnPay",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const PaymentStatus = {
  Pending: "pending",
  Confirmed: "confirmed",
  Voided: "voided",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const RECORDABLE_PAYMENT_METHODS = [
  PaymentMethod.Cash,
  PaymentMethod.BankTransfer,
] as const;

export type RecordablePaymentMethod =
  (typeof RECORDABLE_PAYMENT_METHODS)[number];

export const OTHER_PAYER = "__other__";

export const PAYER_NAME_MAX_LENGTH = 100;
export const TRANSACTION_REFERENCE_MAX_LENGTH = 100;
export const PAYMENT_NOTE_MAX_LENGTH = 2000;
export const VOID_REASON_MAX_LENGTH = 1000;

export const TRANSFER_CONTENT_MAX_LENGTH = 25;
