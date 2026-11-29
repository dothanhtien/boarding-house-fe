import type { PaymentGateway } from "./constants";

export type OrganizationPaymentGateway = {
  id: string;
  organizationId: string;
  gateway: PaymentGateway;
  merchantCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type UpsertOrganizationPaymentGatewayPayload = {
  merchantCode: string;
  secret?: string;
  isActive: boolean;
};
