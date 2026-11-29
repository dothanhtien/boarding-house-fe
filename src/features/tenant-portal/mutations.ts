import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PaymentGateway } from "@/features/payment-gateways/constants";
import type { ApiError } from "@/lib/axios";
import { tenantPortalApi } from "./api";
import { tenantPortalKeys } from "./queries";
import type {
  CreateOnlinePaymentPayload,
  OnlineCheckout,
  OnlinePaymentReturnResult,
  SubmitOnlinePaymentReturnPayload,
} from "./types";

export function useCreateOnlinePayment() {
  const queryClient = useQueryClient();

  return useMutation<
    OnlineCheckout,
    ApiError,
    { invoiceId: string; payload: CreateOnlinePaymentPayload }
  >({
    mutationFn: ({ invoiceId, payload }) =>
      tenantPortalApi.createOnlinePayment(invoiceId, payload),
    onError(_error, { invoiceId }) {
      queryClient.invalidateQueries({
        queryKey: tenantPortalKeys.invoice(invoiceId),
      });
    },
  });
}

export function useSubmitOnlinePaymentReturn() {
  const queryClient = useQueryClient();

  return useMutation<
    OnlinePaymentReturnResult,
    ApiError,
    {
      gateway: PaymentGateway;
      invoiceId: string;
      payload: SubmitOnlinePaymentReturnPayload;
    }
  >({
    mutationFn: ({ gateway, payload }) =>
      tenantPortalApi.submitOnlinePaymentReturn(gateway, payload),
    onSettled(_data, _error, { invoiceId }) {
      queryClient.invalidateQueries({
        queryKey: tenantPortalKeys.invoice(invoiceId),
        exact: true,
      });
      queryClient.invalidateQueries({
        queryKey: [...tenantPortalKeys.all, "payments"],
      });
    },
  });
}
