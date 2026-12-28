import dayjs, { type Dayjs } from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import { RoleSlugs } from "@/enums/roles";
import { formatBillingMonth } from "@/features/invoices/utils";
import { LeaseStatus } from "@/features/leases/constants";
import type { Lease } from "@/features/leases/types";
import { PaymentMethod } from "@/features/payments/constants";
import { toPaymentDate } from "@/features/payments/utils";
import {
  DEDUCTION_REASON_MAX_LENGTH,
  DepositReturnStatus,
  DepositReturnsTab,
} from "./constants";
import type {
  CompleteDepositReturnFormValues,
  DepositReturnFormValues,
} from "./schemas";
import type {
  CompleteDepositReturnPayload,
  CreateDepositReturnPayload,
  DepositReturn,
  DepositReturnDetail,
  UpdateDepositReturnPayload,
} from "./types";

const roundMoney = (amount: number) => Math.round(amount * 100) / 100;

export const getAmountToReturn = (
  depositReturn: Pick<
    DepositReturn,
    "depositOriginal" | "deductionAmount" | "returnedAmount" | "status"
  >,
) =>
  depositReturn.status === DepositReturnStatus.Completed &&
  depositReturn.returnedAmount != null
    ? depositReturn.returnedAmount
    : roundMoney(
        Math.max(
          0,
          depositReturn.depositOriginal - depositReturn.deductionAmount,
        ),
      );

export const canCompleteDepositReturn = (roleSlug: string | null) =>
  roleSlug === RoleSlugs.OrganizationAdmin;

export const canManageDepositReturn = (roleSlug: string | null) =>
  roleSlug === RoleSlugs.OrganizationAdmin ||
  roleSlug === RoleSlugs.OrganizationStaff;

export const isDepositReturnOpen = (
  depositReturn: Pick<DepositReturn, "status">,
) => depositReturn.status !== DepositReturnStatus.Cancelled;

export const toDepositReturnFormValues = (
  depositReturn?: Pick<
    DepositReturn,
    "deductionAmount" | "deductionReason" | "note"
  >,
): DepositReturnFormValues => ({
  deductionAmount: String(depositReturn?.deductionAmount ?? 0),
  deductionReason: depositReturn?.deductionReason ?? "",
  note: depositReturn?.note ?? "",
});

const trimmedOrNull = (value: string) => value.trim() || null;

export function toCreateDepositReturnPayload(
  values: DepositReturnFormValues,
): CreateDepositReturnPayload {
  const deductionAmount = Number(values.deductionAmount);
  const payload: CreateDepositReturnPayload = { deductionAmount };
  const reason = trimmedOrNull(values.deductionReason);
  if (deductionAmount > 0 && reason) payload.deductionReason = reason;
  const note = trimmedOrNull(values.note);
  if (note) payload.note = note;
  return payload;
}

export function toUpdateDepositReturnPayload(
  initial: Pick<DepositReturn, "deductionAmount" | "deductionReason" | "note">,
  values: DepositReturnFormValues,
): UpdateDepositReturnPayload {
  const payload: UpdateDepositReturnPayload = {};
  const deductionAmount = Number(values.deductionAmount);
  const reason =
    deductionAmount > 0 ? trimmedOrNull(values.deductionReason) : null;
  const note = trimmedOrNull(values.note);

  if (deductionAmount !== initial.deductionAmount)
    payload.deductionAmount = deductionAmount;
  if (reason !== (initial.deductionReason ?? null))
    payload.deductionReason = reason;
  if (note !== (initial.note ?? null)) payload.note = note;

  return payload;
}

export function buildSuggestedDeduction(
  detail: Pick<DepositReturnDetail, "suggestedDeduction" | "unpaidInvoices">,
  t: AppTranslator,
) {
  const invoices = detail.unpaidInvoices.map(
    (invoice) => invoice.invoiceNumber,
  );
  const reason = invoices.length
    ? t("depositReturns.suggestedReason", { invoices: invoices.join(", ") })
    : "";
  return {
    amount: detail.suggestedDeduction,
    reason: reason.slice(0, DEDUCTION_REASON_MAX_LENGTH),
  };
}

export const formatUnpaidInvoices = (
  detail: Pick<DepositReturnDetail, "unpaidInvoices">,
  formatAmount: (amount: number) => string,
) =>
  detail.unpaidInvoices
    .map(
      (invoice) =>
        `${invoice.invoiceNumber} (${formatBillingMonth(invoice.billingMonth)}) ${formatAmount(invoice.remainingAmount)}`,
    )
    .join(", ");

export function toCompleteDepositReturnPayload(
  depositReturn: DepositReturn,
  values: CompleteDepositReturnFormValues,
  now: Dayjs = dayjs(),
): CompleteDepositReturnPayload {
  const returnedAmount = getAmountToReturn(depositReturn);
  const payload: CompleteDepositReturnPayload = {
    returnedAmount,
    returnedAt: toPaymentDate(values.returnedOn, now),
  };
  if (returnedAmount > 0 && values.method) {
    payload.method = values.method;
    const reference = values.transactionReference.trim();
    if (values.method === PaymentMethod.BankTransfer && reference)
      payload.transactionReference = reference;
  }
  return payload;
}

export const isDepositReturnStatus = (
  value: unknown,
): value is DepositReturnStatus =>
  Object.values<unknown>(DepositReturnStatus).includes(value);

export const ALL_STATUSES = "all";

export const parseDepositReturnListQuery = (query: URLSearchParams) => {
  const status = query.get("status");
  return {
    view:
      query.get("view") === DepositReturnsTab.Awaiting
        ? DepositReturnsTab.Awaiting
        : DepositReturnsTab.Returns,
    propertyId: query.get("propertyId") ?? "",
    status: isDepositReturnStatus(status)
      ? status
      : status === ALL_STATUSES
        ? ""
        : DepositReturnStatus.Pending,
  } as const;
};

export const getLeaseEndedOn = (
  lease: Pick<Lease, "status" | "endDate" | "terminatedAt">,
) =>
  lease.status === LeaseStatus.Terminated && lease.terminatedAt
    ? lease.terminatedAt
    : lease.endDate;
