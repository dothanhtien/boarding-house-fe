import dayjs from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import type { Room } from "@/features/rooms/types";
import {
  DateFormat,
  DateStyle,
  type FormatDate,
  getUtcToday,
} from "@/utils/date";
import { LeaseStatus, MAX_LEASE_TENANTS } from "./constants";
import type { LeaseTenantFormValue } from "./schemas";
import type { Lease, LeaseTenant, UpdateLeaseTenantPayload } from "./types";

export function formatLeaseTerm(
  lease: Pick<Lease, "startDate" | "endDate">,
  t: AppTranslator,
  formatDate: FormatDate,
) {
  const start = formatDate(lease.startDate, DateStyle.Date);
  return lease.endDate
    ? `${start} → ${formatDate(lease.endDate, DateStyle.Date)}`
    : t("leases.openEnded", { start });
}

export function formatBillingPeriod(startDate: string, t: AppTranslator) {
  const day = dayjs.utc(startDate).date();
  return day > 28
    ? t("leases.billingPeriodMonthEnd", { day })
    : t("leases.billingPeriodValue", { day });
}

export const isBillingPeriodStart = (date: string, startDate: string) => {
  const day = dayjs.utc(date);
  return (
    day.date() === Math.min(dayjs.utc(startDate).date(), day.daysInMonth())
  );
};

export const getEndDateOfTerm = (startDate: string, months: number) =>
  dayjs
    .utc(startDate)
    .add(months, "month")
    .subtract(1, "day")
    .format(DateFormat.Date);

export const isLeaseEditable = (lease: Pick<Lease, "status">) =>
  lease.status === LeaseStatus.Draft;

export const isLeaseTerminable = (lease: Pick<Lease, "status">) =>
  lease.status === LeaseStatus.Active;

export const getLatestLeftDate = (
  lease: Pick<Lease, "startDate">,
  today: string = getUtcToday(),
) => {
  const startDate = lease.startDate.slice(0, 10);
  return today > startDate ? today : startDate;
};

export type ActivationBlocker = {
  message: string;
  fixableInForm: boolean;
};

export function getActivationBlockers(
  lease: Pick<Lease, "status" | "startDate" | "endDate" | "tenants">,
  room: Pick<Room, "capacity" | "roomStatus"> | undefined,
  t: AppTranslator,
  today: string = getUtcToday(),
): ActivationBlocker[] {
  if (lease.status !== LeaseStatus.Draft)
    return [{ message: t("leases.blockers.onlyDraft"), fixableInForm: false }];

  const blockers: ActivationBlocker[] = [];
  const representatives = lease.tenants.filter(
    (tenant) => tenant.isRepresentative,
  );

  if (lease.tenants.length === 0)
    blockers.push({
      message: t("leases.blockers.noTenant"),
      fixableInForm: true,
    });
  else if (representatives.length !== 1)
    blockers.push({
      message: t("leases.blockers.noRepresentative"),
      fixableInForm: true,
    });

  if (room?.capacity != null && lease.tenants.length > room.capacity)
    blockers.push({
      message: t("leases.errors.roomCapacity", { capacity: room.capacity }),
      fixableInForm: true,
    });

  if (lease.endDate && lease.endDate.slice(0, 10) <= today)
    blockers.push({
      message: t("leases.blockers.ended"),
      fixableInForm: true,
    });
  else if (
    lease.endDate &&
    isBillingPeriodStart(lease.endDate, lease.startDate)
  )
    blockers.push({
      message: t("leases.blockers.endOnPeriodStart"),
      fixableInForm: true,
    });

  if (room?.roomStatus === "maintenance")
    blockers.push({
      message: t("leases.blockers.roomMaintenance"),
      fixableInForm: false,
    });

  return blockers;
}

export function buildTenantChanges(
  original: LeaseTenant[],
  values: LeaseTenantFormValue[],
): UpdateLeaseTenantPayload[] {
  const updates: UpdateLeaseTenantPayload[] = [];
  const creations: UpdateLeaseTenantPayload[] = [];
  const keptIds = new Set<string>();

  for (const value of values) {
    const joinedDate = value.joinedDate || null;
    const existing =
      original.find(
        (tenant) => !keptIds.has(tenant.id) && tenant.id === value.tenantId,
      ) ??
      original.find(
        (tenant) => !keptIds.has(tenant.id) && tenant.userId === value.userId,
      );

    if (!existing) {
      creations.push({
        userId: value.userId,
        isRepresentative: value.isRepresentative,
        joinedDate,
      });
      continue;
    }

    keptIds.add(existing.id);
    const change: UpdateLeaseTenantPayload = { id: existing.id };
    if (value.isRepresentative !== existing.isRepresentative)
      change.isRepresentative = value.isRepresentative;
    if (joinedDate !== existing.joinedDate) change.joinedDate = joinedDate;
    if (Object.keys(change).length > 1) updates.push(change);
  }

  const deletions: UpdateLeaseTenantPayload[] = original
    .filter((tenant) => !keptIds.has(tenant.id))
    .map((tenant) => ({ id: tenant.id, isDeleted: true }));

  return [
    ...deletions,
    ...updates.filter((change) => change.isRepresentative === false),
    ...updates.filter((change) => change.isRepresentative !== false),
    ...creations,
  ];
}

export const isLeaseStatus = (value: unknown): value is LeaseStatus =>
  Object.values<unknown>(LeaseStatus).includes(value);

export const parseLeaseListQuery = (query: URLSearchParams) => {
  const status = query.get("status");
  return {
    propertyId: query.get("propertyId") ?? "",
    status: isLeaseStatus(status) ? status : "",
  } as const;
};

export const canManageLeaseTenants = (lease: Pick<Lease, "status">) =>
  lease.status === LeaseStatus.Active;

export const getCurrentTenants = (lease: Pick<Lease, "tenants">) =>
  lease.tenants.filter((tenant) => tenant.leftDate === null);

export const getMaxCurrentTenants = (capacity?: number | null) =>
  Math.min(capacity ?? MAX_LEASE_TENANTS, MAX_LEASE_TENANTS);

export const getMoveOutDateRange = (
  lease: Pick<Lease, "startDate" | "endDate">,
  tenant: Pick<LeaseTenant, "joinedDate">,
  today: string = getUtcToday(),
) => {
  const latest = getLatestLeftDate(lease, today);
  const endDate = lease.endDate?.slice(0, 10);
  return {
    min: tenant.joinedDate ?? lease.startDate.slice(0, 10),
    max: endDate && endDate < latest ? endDate : latest,
  };
};

export const validateMoveOutDate = (
  leftDate: string,
  range: { min: string; max: string },
  t: AppTranslator,
  formatDate: FormatDate,
) => {
  if (!leftDate)
    return t("validation.required", { label: t("leases.moveOut.date") });
  if (leftDate < range.min || leftDate > range.max)
    return range.min === range.max
      ? t("leases.errors.moveOutDateExact", {
          date: formatDate(range.min, DateStyle.Date),
        })
      : t("leases.errors.moveOutDateRange", {
          min: formatDate(range.min, DateStyle.Date),
          max: formatDate(range.max, DateStyle.Date),
        });
  return null;
};

export const validateJoinedDate = (
  joinedDate: string,
  lease: Pick<Lease, "startDate" | "endDate">,
  t: AppTranslator,
  formatDate: FormatDate,
) => {
  if (!joinedDate)
    return t("validation.required", {
      label: t("leases.addTenant.moveInDate"),
    });
  const startDate = lease.startDate.slice(0, 10);
  const endDate = lease.endDate?.slice(0, 10);
  if (joinedDate < startDate)
    return t("leases.errors.moveInTooEarly", {
      date: formatDate(startDate, DateStyle.Date),
    });
  if (endDate && joinedDate >= endDate)
    return t("leases.errors.moveInTooLate", {
      date: formatDate(endDate, DateStyle.Date),
    });
  return null;
};

export const buildRepresentativeChanges = (
  lease: Pick<Lease, "tenants">,
  newRepresentativeId: string,
): UpdateLeaseTenantPayload[] => [
  ...lease.tenants
    .filter(
      (tenant) => tenant.isRepresentative && tenant.id !== newRepresentativeId,
    )
    .map((tenant) => ({ id: tenant.id, isRepresentative: false })),
  { id: newRepresentativeId, isRepresentative: true },
];

export const buildMoveOutChanges = (
  tenant: Pick<LeaseTenant, "id" | "isRepresentative">,
  leftDate: string,
  newRepresentativeId?: string,
): UpdateLeaseTenantPayload[] => {
  const moveOut: UpdateLeaseTenantPayload = { id: tenant.id, leftDate };
  if (!tenant.isRepresentative) return [moveOut];
  return [
    { ...moveOut, isRepresentative: false },
    ...(newRepresentativeId
      ? [{ id: newRepresentativeId, isRepresentative: true }]
      : []),
  ];
};
