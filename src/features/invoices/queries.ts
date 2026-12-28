import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/axios";
import { useOrganizationStore } from "@/store/organizationStore";
import { toBillingMonth } from "@/utils/month";
import { invoicesApi } from "./api";
import type {
  CreateInvoicePayload,
  GetInvoiceGenerationRunsParams,
  GetInvoicesParams,
  InvoicePreview,
} from "./types";

export const invoiceKeys = {
  all: ["invoices"] as const,
  lists: () => [...invoiceKeys.all, "list"] as const,
  list: (params: GetInvoicesParams) =>
    [...invoiceKeys.lists(), params] as const,
  detail: (id: string) => [...invoiceKeys.all, "detail", id] as const,
  statusHistories: (id: string) =>
    [...invoiceKeys.detail(id), "status-histories"] as const,
  reminders: (id: string) => [...invoiceKeys.detail(id), "reminders"] as const,
  recipients: (id: string) =>
    [...invoiceKeys.detail(id), "recipients"] as const,
  paymentQr: (id: string) => [...invoiceKeys.detail(id), "payment-qr"] as const,
  previews: () => [...invoiceKeys.all, "preview"] as const,
  preview: (payload: CreateInvoicePayload | null) =>
    [...invoiceKeys.previews(), payload] as const,
};

export const invoiceGenerationRunKeys = {
  all: ["invoice-generation-runs"] as const,
  lists: () => [...invoiceGenerationRunKeys.all, "list"] as const,
  list: (
    organizationId: string | null,
    params: GetInvoiceGenerationRunsParams,
  ) => [...invoiceGenerationRunKeys.lists(), organizationId, params] as const,
};

export function useInvoices(
  params: GetInvoicesParams,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: ({ signal }) => invoicesApi.getInvoices(params, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useInvoice(id: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: invoiceKeys.detail(id),
    queryFn: ({ signal }) => invoicesApi.getInvoice(id, signal),
    enabled: options.enabled ?? true,
  });
}

export function useInvoicePreview(payload: CreateInvoicePayload | null) {
  return useQuery<InvoicePreview, ApiError>({
    queryKey: invoiceKeys.preview(payload),
    queryFn: ({ signal }) => invoicesApi.previewInvoice(payload!, signal),
    enabled: payload !== null,
    placeholderData: keepPreviousData,
    staleTime: 0,
    retry: false,
  });
}

export function useInvoiceStatusHistories(id: string) {
  return useQuery({
    queryKey: invoiceKeys.statusHistories(id),
    queryFn: ({ signal }) => invoicesApi.getStatusHistories(id, signal),
  });
}

export function useInvoiceReminders(id: string) {
  return useQuery({
    queryKey: invoiceKeys.reminders(id),
    queryFn: ({ signal }) => invoicesApi.getReminders(id, signal),
    staleTime: 0,
  });
}

export function useInvoiceRecipients(id: string) {
  return useQuery({
    queryKey: invoiceKeys.recipients(id),
    queryFn: ({ signal }) => invoicesApi.getRecipients(id, signal),
    staleTime: 0,
    gcTime: 0,
  });
}

export function useAwaitingSendCount(
  { propertyId, month }: { propertyId: string; month: string },
  options: { enabled?: boolean } = {},
) {
  const params: GetInvoicesParams = {
    propertyId,
    billingMonth: toBillingMonth(month),
    awaitingSend: true,
    page: 1,
    pageSize: 1,
  };

  return useQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: ({ signal }) => invoicesApi.getInvoices(params, signal),
    select: (data) => data.totalItems,
    enabled: options.enabled ?? true,
    staleTime: 0,
  });
}

export function useInvoiceGenerationRuns(
  params: GetInvoiceGenerationRunsParams,
) {
  const organizationId = useOrganizationStore((s) => s.selectedOrganizationId);

  return useQuery({
    queryKey: invoiceGenerationRunKeys.list(organizationId, params),
    queryFn: ({ signal }) =>
      invoicesApi.getInvoiceGenerationRuns(params, signal),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === organizationId ? previousData : undefined,
  });
}
