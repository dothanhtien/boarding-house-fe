import type { RecordablePaymentMethod } from "@/features/payments/constants";
import { ListQueryParams, PagedResult } from "@/types";
import type { DepositReturnStatus } from "./constants";

export type DepositReturn = {
  id: string;
  organizationId: string;
  propertyId: string;
  propertyName: string;
  roomId: string;
  roomNumber: string;
  leaseId: string;
  leaseCode: string;
  status: DepositReturnStatus;
  depositOriginal: number;
  deductionAmount: number;
  deductionReason: string | null;
  returnedAmount: number | null;
  returnedAt: string | null;
  processedBy: string | null;
  paymentId: string | null;
  paymentMethod: RecordablePaymentMethod | null;
  transactionReference: string | null;
  note: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string | null;
};

export type DepositReturnUnpaidInvoice = {
  id: string;
  invoiceNumber: string;
  billingMonth: string;
  remainingAmount: number;
};

export type DepositReturnDetail = DepositReturn & {
  unpaidInvoices: DepositReturnUnpaidInvoice[];
  suggestedDeduction: number;
  uninvoicedReadingCount: number;
};

export type GetDepositReturnsParams = Omit<ListQueryParams, "isActive"> & {
  propertyId?: string;
  leaseId?: string;
  status?: DepositReturnStatus;
};

export type GetDepositReturnsResponse = PagedResult<DepositReturn>;

export type CreateDepositReturnPayload = {
  deductionAmount: number;
  deductionReason?: string;
  note?: string;
};

export type UpdateDepositReturnPayload = Partial<{
  deductionAmount: number;
  deductionReason: string | null;
  note: string | null;
}>;

export type CompleteDepositReturnPayload = {
  returnedAmount: number;
  method?: RecordablePaymentMethod;
  returnedAt: string;
  transactionReference?: string;
};
