import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { paymentGatewaysApi } from "./api";
import type { OrganizationPaymentGateway } from "./types";

export const paymentGatewayKeys = {
  all: ["payment-gateways"] as const,
  organization: (organizationId: string) =>
    [...paymentGatewayKeys.all, "organization", organizationId] as const,
};

export function useOrganizationPaymentGateways(organizationId: string) {
  return useQuery<OrganizationPaymentGateway[], ApiError>({
    queryKey: paymentGatewayKeys.organization(organizationId),
    queryFn: ({ signal }) =>
      paymentGatewaysApi.getOrganizationPaymentGateways(organizationId, signal),
  });
}
