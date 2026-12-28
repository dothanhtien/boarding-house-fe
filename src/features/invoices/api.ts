import { api } from "@/lib/axios";
import {
  INVOICE_GENERATION_TIMEOUT_MS,
  INVOICE_SENDING_TIMEOUT_MS,
} from "./constants";
import {
  CancelInvoicePayload,
  CreateInvoicePayload,
  GenerateInvoicesPayload,
  GetInvoiceGenerationRunsParams,
  GetInvoiceGenerationRunsResponse,
  GetInvoicesParams,
  GetInvoicesResponse,
  InvoiceDetail,
  InvoiceGenerationRun,
  InvoicePreview,
  InvoiceRecipient,
  InvoiceReminder,
  InvoiceStatusHistory,
  SendInvoicesPayload,
  SendInvoicesResult,
  UpdateInvoicePayload,
} from "./types";

export const invoicesApi = {
  async getInvoices(
    params: GetInvoicesParams,
    signal?: AbortSignal,
  ): Promise<GetInvoicesResponse> {
    const res = await api.get<GetInvoicesResponse>("/invoices", {
      params,
      signal,
    });
    return res.data;
  },

  async getInvoice(id: string, signal?: AbortSignal): Promise<InvoiceDetail> {
    const res = await api.get<InvoiceDetail>(`/invoices/${id}`, { signal });
    return res.data;
  },

  async previewInvoice(
    payload: CreateInvoicePayload,
    signal?: AbortSignal,
  ): Promise<InvoicePreview> {
    const res = await api.post<InvoicePreview>("/invoices/preview", payload, {
      signal,
    });
    return res.data;
  },

  async createInvoice(payload: CreateInvoicePayload): Promise<InvoiceDetail> {
    const res = await api.post<InvoiceDetail>("/invoices", payload);
    return res.data;
  },

  async updateInvoice(
    id: string,
    payload: UpdateInvoicePayload,
  ): Promise<InvoiceDetail> {
    const res = await api.patch<InvoiceDetail>(`/invoices/${id}`, payload);
    return res.data;
  },

  async cancelInvoice(
    id: string,
    payload: CancelInvoicePayload,
  ): Promise<InvoiceDetail> {
    const res = await api.post<InvoiceDetail>(
      `/invoices/${id}/cancel`,
      payload,
    );
    return res.data;
  },

  async getStatusHistories(
    id: string,
    signal?: AbortSignal,
  ): Promise<InvoiceStatusHistory[]> {
    const res = await api.get<InvoiceStatusHistory[]>(
      `/invoices/${id}/status-histories`,
      { signal },
    );
    return res.data;
  },

  async sendInvoice(id: string): Promise<InvoiceDetail> {
    const res = await api.post<InvoiceDetail>(`/invoices/${id}/send`);
    return res.data;
  },

  async getRecipients(
    id: string,
    signal?: AbortSignal,
  ): Promise<InvoiceRecipient[]> {
    const res = await api.get<InvoiceRecipient[]>(
      `/invoices/${id}/recipients`,
      { signal },
    );
    return res.data;
  },

  async getReminders(
    id: string,
    signal?: AbortSignal,
  ): Promise<InvoiceReminder[]> {
    const res = await api.get<InvoiceReminder[]>(`/invoices/${id}/reminders`, {
      signal,
    });
    return res.data;
  },

  async sendInvoices(
    propertyId: string,
    payload: SendInvoicesPayload,
  ): Promise<SendInvoicesResult> {
    const res = await api.post<SendInvoicesResult>(
      `/properties/${propertyId}/invoices/send`,
      payload,
      { timeout: INVOICE_SENDING_TIMEOUT_MS },
    );
    return res.data;
  },

  async generateInvoices(
    propertyId: string,
    payload: GenerateInvoicesPayload,
  ): Promise<InvoiceGenerationRun> {
    const res = await api.post<InvoiceGenerationRun>(
      `/properties/${propertyId}/invoices/generate`,
      payload,
      { timeout: INVOICE_GENERATION_TIMEOUT_MS },
    );
    return res.data;
  },

  async getInvoiceGenerationRuns(
    params: GetInvoiceGenerationRunsParams,
    signal?: AbortSignal,
  ): Promise<GetInvoiceGenerationRunsResponse> {
    const res = await api.get<GetInvoiceGenerationRunsResponse>(
      "/invoice-generation-runs",
      { params, signal },
    );
    return res.data;
  },
};
