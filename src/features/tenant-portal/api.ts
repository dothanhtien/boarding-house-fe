import type { PaymentGateway } from "@/features/payment-gateways/constants";
import type { InvoicePaymentQr } from "@/features/vietqr/types";
import { api } from "@/lib/axios";
import type {
  CreateOnlinePaymentPayload,
  GetMyInvoicesParams,
  GetMyInvoicesResponse,
  GetMyLeasesParams,
  GetMyLeasesResponse,
  GetMyPaymentsParams,
  GetMyPaymentsResponse,
  GetMyUtilityReadingsParams,
  GetMyUtilityReadingsResponse,
  MyInvoiceDetail,
  MyLeaseDetail,
  MyOnlinePaymentGateway,
  OnlineCheckout,
  OnlinePaymentReturnResult,
  SubmitOnlinePaymentReturnPayload,
  Tenancy,
} from "./types";

export const tenantPortalApi = {
  async getTenancy(signal?: AbortSignal): Promise<Tenancy> {
    const res = await api.get<Tenancy>("/me/tenancy", { signal });
    return res.data;
  },

  async getLeases(
    params: GetMyLeasesParams,
    signal?: AbortSignal,
  ): Promise<GetMyLeasesResponse> {
    const res = await api.get<GetMyLeasesResponse>("/me/leases", {
      params,
      signal,
    });
    return res.data;
  },

  async getLease(id: string, signal?: AbortSignal): Promise<MyLeaseDetail> {
    const res = await api.get<MyLeaseDetail>(`/me/leases/${id}`, { signal });
    return res.data;
  },

  async getUtilityReadings(
    leaseId: string,
    params: GetMyUtilityReadingsParams,
    signal?: AbortSignal,
  ): Promise<GetMyUtilityReadingsResponse> {
    const res = await api.get<GetMyUtilityReadingsResponse>(
      `/me/leases/${leaseId}/utility-readings`,
      { params, signal },
    );
    return res.data;
  },

  async getInvoices(
    params: GetMyInvoicesParams,
    signal?: AbortSignal,
  ): Promise<GetMyInvoicesResponse> {
    const res = await api.get<GetMyInvoicesResponse>("/me/invoices", {
      params,
      signal,
    });
    return res.data;
  },

  async getInvoice(id: string, signal?: AbortSignal): Promise<MyInvoiceDetail> {
    const res = await api.get<MyInvoiceDetail>(`/me/invoices/${id}`, {
      signal,
    });
    return res.data;
  },

  async getInvoicePaymentQr(
    id: string,
    signal?: AbortSignal,
  ): Promise<InvoicePaymentQr> {
    const res = await api.get<InvoicePaymentQr>(
      `/me/invoices/${id}/payment-qr`,
      { signal },
    );
    return res.data;
  },

  async getInvoiceOnlineGateways(
    id: string,
    signal?: AbortSignal,
  ): Promise<MyOnlinePaymentGateway[]> {
    const res = await api.get<MyOnlinePaymentGateway[]>(
      `/me/invoices/${id}/online-payment-gateways`,
      { signal },
    );
    return res.data;
  },

  async createOnlinePayment(
    id: string,
    payload: CreateOnlinePaymentPayload,
  ): Promise<OnlineCheckout> {
    const res = await api.post<OnlineCheckout>(
      `/me/invoices/${id}/online-payments`,
      payload,
    );
    return res.data;
  },

  async submitOnlinePaymentReturn(
    gateway: PaymentGateway,
    payload: SubmitOnlinePaymentReturnPayload,
  ): Promise<OnlinePaymentReturnResult> {
    const res = await api.post<OnlinePaymentReturnResult>(
      `/me/payments/${gateway}/return`,
      payload,
    );
    return res.data;
  },

  async getPayments(
    params: GetMyPaymentsParams,
    signal?: AbortSignal,
  ): Promise<GetMyPaymentsResponse> {
    const res = await api.get<GetMyPaymentsResponse>("/me/payments", {
      params,
      signal,
    });
    return res.data;
  },
};
