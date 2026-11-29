import { VnPayResponseCode } from "@/features/payment-gateways/constants";
import { PaymentStatus } from "@/features/payments/constants";
import { OnlinePaymentReturnState } from "./constants";
import type { MyInvoice, MyPayment } from "./types";
import { isInvoiceUnpaid } from "./utils";

export function getOnlinePaymentReturnState({
  responseCode,
  payment,
  invoice,
  timedOut,
}: {
  responseCode: string | null;
  payment: Pick<MyPayment, "status"> | undefined;
  invoice: Pick<MyInvoice, "status" | "remainingAmount"> | undefined;
  timedOut: boolean;
}): OnlinePaymentReturnState {
  const cancelled = responseCode === VnPayResponseCode.CancelledByCustomer;

  if (payment?.status === PaymentStatus.Confirmed) {
    return OnlinePaymentReturnState.Confirmed;
  }
  if (payment?.status === PaymentStatus.Voided) {
    return cancelled
      ? OnlinePaymentReturnState.Cancelled
      : OnlinePaymentReturnState.Failed;
  }
  if (responseCode && responseCode !== VnPayResponseCode.Success) {
    return cancelled
      ? OnlinePaymentReturnState.Cancelled
      : OnlinePaymentReturnState.Failed;
  }
  if (!payment && invoice && !isInvoiceUnpaid(invoice)) {
    return OnlinePaymentReturnState.Confirmed;
  }
  return timedOut
    ? OnlinePaymentReturnState.Delayed
    : OnlinePaymentReturnState.Confirming;
}
