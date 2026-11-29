import type { PaymentGateway } from "./constants";

export type OrganizationPaymentGateway = {
  id: string;
  organizationId: string;
  gateway: PaymentGateway;
  merchantCode: string;
  /** MoMo only; null for gateways without an access key. Not a secret. */
  accessKey: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type UpsertOrganizationPaymentGatewayPayload = {
  merchantCode: string;
  /** Required for MoMo, must be omitted for other gateways. */
  accessKey?: string;
  secret?: string;
  isActive: boolean;
};
