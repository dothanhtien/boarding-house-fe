import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { paymentGatewaysApi } from "./api";
import type { PaymentGateway } from "./constants";
import { paymentGatewayKeys } from "./queries";
import type {
  OrganizationPaymentGateway,
  UpsertOrganizationPaymentGatewayPayload,
} from "./types";

export function useUpsertOrganizationPaymentGateway() {
  const queryClient = useQueryClient();

  return useMutation<
    OrganizationPaymentGateway,
    ApiError,
    {
      organizationId: string;
      gateway: PaymentGateway;
      payload: UpsertOrganizationPaymentGatewayPayload;
    }
  >({
    mutationFn: ({ organizationId, gateway, payload }) =>
      paymentGatewaysApi.upsertOrganizationPaymentGateway(
        organizationId,
        gateway,
        payload,
      ),
    onSuccess(data, { organizationId }) {
      queryClient.setQueryData<OrganizationPaymentGateway[]>(
        paymentGatewayKeys.organization(organizationId),
        (current) =>
          current
            ? [...current.filter((item) => item.gateway !== data.gateway), data]
            : [data],
      );
    },
  });
}
