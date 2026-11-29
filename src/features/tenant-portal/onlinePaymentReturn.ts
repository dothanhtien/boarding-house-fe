import { InvoiceStatus } from "@/features/invoices/constants";
import {
  MOMO_IN_PROGRESS_RESULT_CODES,
  MoMoResultCode,
  PaymentGateway,
  VnPayResponseCode,
} from "@/features/payment-gateways/constants";
import { paymentIdFromGatewayOrderRef } from "@/features/payment-gateways/utils";
import { PaymentStatus } from "@/features/payments/constants";
import { GatewayReturnResult, OnlinePaymentReturnState } from "./constants";
import type { MyInvoice, MyPayment } from "./types";

export type GatewayReturn = {
  paymentId: string | null;
  result: GatewayReturnResult | null;
  params: Record<string, string>;
};

type QueryParams = Pick<URLSearchParams, "get" | "entries">;

function readVnPayReturn(query: QueryParams): GatewayReturn {
  const code = query.get("vnp_ResponseCode");
  let result: GatewayReturnResult | null = null;
  if (code === VnPayResponseCode.Success) result = GatewayReturnResult.Success;
  else if (code === VnPayResponseCode.CancelledByCustomer)
    result = GatewayReturnResult.Cancelled;
  else if (code) result = GatewayReturnResult.Failed;

  return {
    paymentId: paymentIdFromGatewayOrderRef(query.get("vnp_TxnRef")),
    result,
    params: Object.fromEntries(
      [...query.entries()].filter(([key]) => key.startsWith("vnp_")),
    ),
  };
}

function readMoMoReturn(query: QueryParams): GatewayReturn {
  const code = query.get("resultCode");
  let result: GatewayReturnResult | null = null;
  if (code === MoMoResultCode.Success) result = GatewayReturnResult.Success;
  else if (code === MoMoResultCode.CancelledByCustomer)
    result = GatewayReturnResult.Cancelled;
  else if (code && MOMO_IN_PROGRESS_RESULT_CODES.includes(code))
    result = GatewayReturnResult.Processing;
  else if (code) result = GatewayReturnResult.Failed;

  return {
    paymentId: paymentIdFromGatewayOrderRef(query.get("orderId")),
    result,
    params: Object.fromEntries(query.entries()),
  };
}

const RETURN_READERS: Record<
  PaymentGateway,
  (query: QueryParams) => GatewayReturn
> = {
  [PaymentGateway.VnPay]: readVnPayReturn,
  [PaymentGateway.Momo]: readMoMoReturn,
};

export const readGatewayReturn = (
  gateway: PaymentGateway,
  query: QueryParams,
): GatewayReturn => RETURN_READERS[gateway](query);

export const isGatewayReturnIncomplete = (
  invoiceId: string,
  { paymentId, result }: Pick<GatewayReturn, "paymentId" | "result">,
) =>
  !invoiceId ||
  (!paymentId &&
    result !== GatewayReturnResult.Cancelled &&
    result !== GatewayReturnResult.Failed);

export function getOnlinePaymentReturnState({
  result,
  payment,
  invoice,
  timedOut,
}: {
  result: GatewayReturnResult | null;
  payment: Pick<MyPayment, "status"> | undefined;
  invoice: Pick<MyInvoice, "status"> | undefined;
  timedOut: boolean;
}): OnlinePaymentReturnState {
  const cancelled = result === GatewayReturnResult.Cancelled;

  if (payment?.status === PaymentStatus.Confirmed) {
    return OnlinePaymentReturnState.Confirmed;
  }
  if (payment?.status === PaymentStatus.Voided) {
    return cancelled
      ? OnlinePaymentReturnState.Cancelled
      : OnlinePaymentReturnState.Failed;
  }
  if (cancelled) return OnlinePaymentReturnState.Cancelled;
  if (result === GatewayReturnResult.Failed) {
    return OnlinePaymentReturnState.Failed;
  }
  if (!payment && invoice?.status === InvoiceStatus.Paid) {
    return OnlinePaymentReturnState.Confirmed;
  }
  return timedOut
    ? OnlinePaymentReturnState.Delayed
    : OnlinePaymentReturnState.Confirming;
}
