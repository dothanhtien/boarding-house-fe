import { api } from "@/lib/axios";
import type { PaymentGateway } from "./constants";
import type {
  OrganizationPaymentGateway,
  UpsertOrganizationPaymentGatewayPayload,
} from "./types";

export const paymentGatewaysApi = {
  async getOrganizationPaymentGateways(
    organizationId: string,
    signal?: AbortSignal,
  ): Promise<OrganizationPaymentGateway[]> {
    const res = await api.get<OrganizationPaymentGateway[]>(
      `/organizations/${organizationId}/payment-gateways`,
      { signal },
    );
    return res.data;
  },

  async upsertOrganizationPaymentGateway(
    organizationId: string,
    gateway: PaymentGateway,
    payload: UpsertOrganizationPaymentGatewayPayload,
  ): Promise<OrganizationPaymentGateway> {
    const res = await api.put<OrganizationPaymentGateway>(
      `/organizations/${organizationId}/payment-gateways/${gateway}`,
      payload,
    );
    return res.data;
  },
};
