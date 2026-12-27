import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { HttpStatus } from "@/enums/httpStatus";
import { paymentKeys } from "@/features/payments/queries";
import { invalidateSystemTasks } from "@/features/tasks/queries";
import { utilityReadingKeys } from "@/features/utility-readings/queries";
import type { ApiError } from "@/lib/axios";
import { invoicesApi } from "./api";
import { invoiceGenerationRunKeys, invoiceKeys } from "./queries";
import type {
  CancelInvoicePayload,
  CreateInvoicePayload,
  GenerateInvoicesPayload,
  InvoiceDetail,
  InvoiceGenerationRun,
  SendInvoicesPayload,
  SendInvoicesResult,
  UpdateInvoicePayload,
} from "./types";
import { isOutcomeUnknown } from "./utils";

async function setInvoiceDetail(
  queryClient: QueryClient,
  invoice: InvoiceDetail,
) {
  const detailKey = invoiceKeys.detail(invoice.id);
  await queryClient.cancelQueries({ queryKey: detailKey, exact: true });
  queryClient.setQueryData(detailKey, invoice);
  queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
}

async function onInvoiceChanged(
  queryClient: QueryClient,
  invoice: InvoiceDetail,
) {
  await setInvoiceDetail(queryClient, invoice);
  queryClient.invalidateQueries({
    queryKey: invoiceKeys.statusHistories(invoice.id),
  });
  queryClient.invalidateQueries({
    queryKey: invoiceKeys.paymentQr(invoice.id),
  });
  queryClient.removeQueries({ queryKey: invoiceKeys.previews() });
  invalidateSystemTasks(queryClient);
}

function onInvoiceChangeFailed(
  queryClient: QueryClient,
  error: ApiError,
  id: string,
) {
  if (
    error.status === HttpStatus.NotFound ||
    error.status === HttpStatus.Conflict
  ) {
    queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(id) });
    queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
  }
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetail, ApiError, CreateInvoicePayload>({
    mutationFn: (payload) => invoicesApi.createInvoice(payload),
    async onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: utilityReadingKeys.all });
      await onInvoiceChanged(queryClient, data);
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();

  return useMutation<
    InvoiceDetail,
    ApiError,
    { id: string; payload: UpdateInvoicePayload }
  >({
    mutationFn: ({ id, payload }) => invoicesApi.updateInvoice(id, payload),
    onSuccess: (data) => onInvoiceChanged(queryClient, data),
    onError: (error, { id }) => onInvoiceChangeFailed(queryClient, error, id),
  });
}

export function useCancelInvoice() {
  const queryClient = useQueryClient();

  return useMutation<
    InvoiceDetail,
    ApiError,
    { id: string; payload: CancelInvoicePayload }
  >({
    mutationFn: ({ id, payload }) => invoicesApi.cancelInvoice(id, payload),
    async onSuccess(data) {
      queryClient.invalidateQueries({ queryKey: utilityReadingKeys.all });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.byInvoice(data.id),
      });
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });
      await onInvoiceChanged(queryClient, data);
    },
    onError: (error, { id }) => onInvoiceChangeFailed(queryClient, error, id),
  });
}

export function useSendInvoice() {
  const queryClient = useQueryClient();

  return useMutation<InvoiceDetail, ApiError, string>({
    mutationFn: (id) => invoicesApi.sendInvoice(id),
    async onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: invoiceKeys.reminders(data.id),
      });
      await setInvoiceDetail(queryClient, data);
    },
    onError(error, id) {
      onInvoiceChangeFailed(queryClient, error, id);
      if (isOutcomeUnknown(error)) {
        queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(id) });
        queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      }
    },
  });
}

export function useSendInvoices() {
  const queryClient = useQueryClient();

  return useMutation<
    SendInvoicesResult,
    ApiError,
    { propertyId: string; payload: SendInvoicesPayload }
  >({
    mutationFn: ({ propertyId, payload }) =>
      invoicesApi.sendInvoices(propertyId, payload),
    onSettled() {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
    },
  });
}

export function useGenerateInvoices() {
  const queryClient = useQueryClient();

  return useMutation<
    InvoiceGenerationRun,
    ApiError,
    { propertyId: string; payload: GenerateInvoicesPayload }
  >({
    mutationFn: ({ propertyId, payload }) =>
      invoicesApi.generateInvoices(propertyId, payload),
    onSettled() {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      queryClient.invalidateQueries({ queryKey: invoiceGenerationRunKeys.all });
      queryClient.invalidateQueries({ queryKey: utilityReadingKeys.all });
      queryClient.removeQueries({ queryKey: invoiceKeys.previews() });
      invalidateSystemTasks(queryClient);
    },
  });
}
