import { PaymentMethod } from "@/features/payments/constants";
import { PaymentGateway } from "./constants";

const ORDER_REF_PATTERN = /^[0-9a-f]{32}$/i;

/**
 * Gateways echo our order reference (`vnp_TxnRef` for VNPay, `orderId` for
 * MoMo), which the backend sets to the payment id without dashes
 * (`Guid.ToString("N")`). Returns the dashed, lower-case id, or null.
 */
export function paymentIdFromGatewayOrderRef(
  orderRef: string | null | undefined,
) {
  if (!orderRef || !ORDER_REF_PATTERN.test(orderRef)) return null;
  const hex = orderRef.toLowerCase();
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export const usesAccessKey = (gateway: PaymentGateway) =>
  gateway === PaymentGateway.Momo;

const PAYMENT_METHOD_GATEWAYS: Partial<Record<PaymentMethod, PaymentGateway>> =
  {
    [PaymentMethod.VnPay]: PaymentGateway.VnPay,
    [PaymentMethod.Momo]: PaymentGateway.Momo,
  };

export const gatewayOfPaymentMethod = (method: PaymentMethod) =>
  PAYMENT_METHOD_GATEWAYS[method] ?? null;
