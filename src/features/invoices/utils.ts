import dayjs from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { RoleSlugs } from "@/enums/roles";
import { isSelectableReadingMonth } from "@/features/utility-readings/utils";
import type { ApiError } from "@/lib/axios";
import {
  formatMonth,
  getCurrentLocalMonth,
  getCurrentUtcMonth,
  getMonthOptions,
  isMonthValue,
  toBillingMonth,
} from "@/utils/month";
import {
  INVOICE_FILTER_MONTH_LOOKBACK,
  INVOICE_MONTH_LOOKBACK,
  INVOICE_SETTLEMENT_TOLERANCE,
  InvoiceIssueCode,
  InvoiceItemSourceType,
  InvoiceReminderChannel,
  InvoiceStatus,
} from "./constants";
import {
  isBlankCustomItem,
  type CreateInvoiceFormValues,
  type CustomItemFormValue,
  type EditInvoiceFormValues,
} from "./schemas";
import type {
  CreateInvoicePayload,
  Invoice,
  InvoiceDetail,
  InvoiceGenerationRun,
  InvoiceGenerationSkipReason,
  InvoiceItem,
  InvoiceReminder,
  InvoiceSend,
  UpdateInvoiceCustomItemPayload,
  UpdateInvoicePayload,
} from "./types";

const EDITABLE_STATUSES: InvoiceStatus[] = [
  InvoiceStatus.Pending,
  InvoiceStatus.Overdue,
];

export const isInvoiceEditable = (invoice: Invoice) =>
  invoice.paidAmount === 0 && EDITABLE_STATUSES.includes(invoice.status);

const PAYABLE_STATUSES: InvoiceStatus[] = [
  InvoiceStatus.Pending,
  InvoiceStatus.Partial,
  InvoiceStatus.Overdue,
];

export const isInvoiceSendable = (invoice: Invoice) =>
  PAYABLE_STATUSES.includes(invoice.status) &&
  invoice.remainingAmount >= INVOICE_SETTLEMENT_TOLERANCE;

export const isInvoiceAwaitingSend = (invoice: Invoice) =>
  !invoice.sentAt && isInvoiceSendable(invoice);

const CHANNEL_ORDER = Object.values(InvoiceReminderChannel);

export function groupReminders(reminders: InvoiceReminder[]): InvoiceSend[] {
  const sends = new Map<string, InvoiceSend>();
  for (const { createdAt, createdBy, channel } of reminders) {
    const send = sends.get(createdAt);
    if (send) send.channels.push(channel);
    else {
      sends.set(createdAt, {
        sentAt: createdAt,
        sentBy: createdBy,
        channels: [channel],
      });
    }
  }
  return [...sends.values()]
    .map((send) => ({
      ...send,
      channels: CHANNEL_ORDER.filter((channel) =>
        send.channels.includes(channel),
      ),
    }))
    .sort((a, b) => dayjs(b.sentAt).diff(a.sentAt));
}

export const isOutcomeUnknown = (error: Pick<ApiError, "status">) =>
  error.status === null || error.status >= HttpStatus.InternalServerError;

export const isInvoiceOverdue = (invoice: Pick<Invoice, "status">) =>
  invoice.status === InvoiceStatus.Overdue;

export const isInvoiceCancellable = (invoice: Invoice) =>
  invoice.status !== InvoiceStatus.Cancelled && invoice.paidAmount === 0;

export const canCancelInvoice = (roleSlug: string | null) =>
  roleSlug === RoleSlugs.OrganizationAdmin;

const currentUtcMonthStart = () => dayjs.utc(`${getCurrentUtcMonth()}-01`);

export const getDefaultInvoiceMonth = () => getCurrentLocalMonth();

export const getInvoiceMonthOptions = (
  lookback = INVOICE_MONTH_LOOKBACK,
  today = currentUtcMonthStart(),
) => getMonthOptions({ today, lookback });

export const getInitialBatchMonth = (month?: string) =>
  getInvoiceMonthOptions(INVOICE_FILTER_MONTH_LOOKBACK).some(
    (option) => option.value === month,
  )
    ? month!
    : getDefaultInvoiceMonth();

export const formatBillingMonth = (billingMonth: string) =>
  formatMonth(billingMonth);

const toDateOnly = (value: string) => value.slice(0, 10);

const trimOrNull = (value: string) => value.trim() || null;

const toCustomItemPayload = (item: CustomItemFormValue) => ({
  description: item.description.trim(),
  quantity: Number(item.quantity),
  unitPrice: Number(item.unitPrice),
});

const toDiscount = (values: {
  discountAmount: string;
  discountReason: string;
}) => {
  const discountAmount = Number(values.discountAmount || 0);
  return {
    discountAmount,
    discountReason:
      discountAmount > 0 ? trimOrNull(values.discountReason) : null,
  };
};

export function toCreateInvoicePayload(
  values: CreateInvoiceFormValues,
): CreateInvoicePayload {
  const customItems = values.customItems
    .filter((item) => !isBlankCustomItem(item))
    .map(toCustomItemPayload);

  return {
    leaseId: values.leaseId,
    billingMonth: toBillingMonth(values.month),
    ...(customItems.length > 0 && { customItems }),
    ...toDiscount(values),
    notes: trimOrNull(values.notes),
  };
}

export const getCustomItems = (invoice: InvoiceDetail) =>
  invoice.items.filter(
    (item) => item.sourceType === InvoiceItemSourceType.Custom,
  );

const toAmountString = (value: number) => String(value);

export function toEditInvoiceFormValues(
  invoice: InvoiceDetail,
): EditInvoiceFormValues {
  return {
    dueDate: toDateOnly(invoice.dueDate),
    discountAmount:
      invoice.discountAmount > 0 ? toAmountString(invoice.discountAmount) : "",
    discountReason: invoice.discountReason ?? "",
    notes: invoice.notes ?? "",
    customItems: getCustomItems(invoice).map((item) => ({
      itemId: item.id,
      description: item.description,
      quantity: toAmountString(item.quantity),
      unitPrice: toAmountString(item.unitPrice),
    })),
  };
}

function diffCustomItem(
  original: InvoiceItem,
  value: CustomItemFormValue,
): UpdateInvoiceCustomItemPayload | null {
  const next = toCustomItemPayload(value);
  const change: UpdateInvoiceCustomItemPayload = { id: original.id };
  if (next.description !== original.description) {
    change.description = next.description;
  }
  if (next.quantity !== original.quantity) change.quantity = next.quantity;
  if (next.unitPrice !== original.unitPrice) change.unitPrice = next.unitPrice;
  return Object.keys(change).length > 1 ? change : null;
}

export function buildInvoicePatch(
  original: InvoiceDetail,
  values: EditInvoiceFormValues,
): UpdateInvoicePayload {
  const patch: UpdateInvoicePayload = {};

  if (values.dueDate !== toDateOnly(original.dueDate)) {
    patch.dueDate = values.dueDate;
  }

  const { discountAmount, discountReason } = toDiscount(values);
  if (discountAmount !== original.discountAmount) {
    patch.discountAmount = discountAmount;
  }
  if (discountReason !== (original.discountReason ?? null)) {
    patch.discountReason = discountReason;
  }

  const notes = trimOrNull(values.notes);
  if (notes !== (original.notes ?? null)) patch.notes = notes;

  const originals = new Map(
    getCustomItems(original).map((item) => [item.id, item]),
  );
  const keptIds = new Set<string>();
  const changes: UpdateInvoiceCustomItemPayload[] = [];

  for (const value of values.customItems) {
    if (isBlankCustomItem(value)) continue;
    const existing = value.itemId ? originals.get(value.itemId) : undefined;
    if (!existing) {
      changes.push(toCustomItemPayload(value));
      continue;
    }
    keptIds.add(existing.id);
    const change = diffCustomItem(existing, value);
    if (change) changes.push(change);
  }

  for (const id of originals.keys()) {
    if (!keptIds.has(id)) changes.push({ id, isDeleted: true });
  }

  if (changes.length > 0) patch.customItems = changes;

  return patch;
}

export const isInvoiceStatus = (value: unknown): value is InvoiceStatus =>
  Object.values<unknown>(InvoiceStatus).includes(value);

export const parseInvoiceListQuery = (query: URLSearchParams) => {
  const status = query.get("status");
  const month = query.get("month");
  return {
    propertyId: query.get("propertyId") ?? "",
    status: isInvoiceStatus(status) ? status : "",
    month: isMonthValue(month) ? month : "",
    awaitingSend: query.get("awaitingSend") === "1",
  } as const;
};

export const parseGenerationRunListQuery = (query: URLSearchParams) => {
  const month = query.get("month");
  const page = Number(query.get("page"));
  return {
    propertyId: query.get("propertyId") ?? "",
    month: isMonthValue(month) ? month : "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const getSkipReasonAction = (
  reason: Pick<InvoiceGenerationSkipReason, "code">,
  { propertyId, month }: { propertyId: string | null; month: string },
  t: AppTranslator,
) =>
  reason.code === InvoiceIssueCode.MissingReading &&
  propertyId &&
  isSelectableReadingMonth(month)
    ? {
        label: t("invoices.recordReadings"),
        href: ROUTES.utilityReadings({ propertyId, month }),
      }
    : null;

export const formatRunDuration = (
  startedAt: string,
  finishedAt: string,
  t: AppTranslator,
) => {
  const milliseconds = dayjs(finishedAt).diff(startedAt);
  if (milliseconds < 1000) return t("invoices.runs.runTime.underOneSecond");
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes > 0
    ? t("invoices.runs.runTime.minutes", { minutes, seconds: seconds % 60 })
    : t("invoices.runs.runTime.seconds", { seconds });
};

export const describeRunTrigger = (
  run: Pick<InvoiceGenerationRun, "triggeredBy">,
  actorName: (userId: string | null) => string,
  t: AppTranslator,
) =>
  run.triggeredBy ? actorName(run.triggeredBy) : t("invoices.runs.automatic");
