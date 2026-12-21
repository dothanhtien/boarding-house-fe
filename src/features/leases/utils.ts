import type { Room } from "@/features/rooms/types";
import { DateFormat, formatDate, getUtcToday } from "@/utils/date";
import { LeaseOrigin, LeaseStatus, MAX_LEASE_TENANTS } from "./constants";
import type { LeaseTenantFormValue } from "./schemas";
import type { Lease, LeaseTenant, UpdateLeaseTenantPayload } from "./types";

export function formatLeaseTerm(lease: Pick<Lease, "startDate" | "endDate">) {
  const start = formatDate(lease.startDate, DateFormat.Date);
  return lease.endDate
    ? `${start} → ${formatDate(lease.endDate, DateFormat.Date)}`
    : `${start} → Open-ended`;
}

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
  lease: Pick<Lease, "status" | "endDate" | "tenants">,
  room: Pick<Room, "capacity" | "roomStatus"> | undefined,
  today: string = getUtcToday(),
): ActivationBlocker[] {
  if (lease.status !== LeaseStatus.Draft)
    return [
      { message: "Only draft leases can be activated", fixableInForm: false },
    ];

  const blockers: ActivationBlocker[] = [];
  const representatives = lease.tenants.filter(
    (tenant) => tenant.isRepresentative,
  );

  if (lease.tenants.length === 0)
    blockers.push({ message: "Add at least one tenant", fixableInForm: true });
  else if (representatives.length !== 1)
    blockers.push({
      message: "Mark exactly one tenant as the representative",
      fixableInForm: true,
    });

  if (room?.capacity != null && lease.tenants.length > room.capacity)
    blockers.push({
      message: `The room allows at most ${room.capacity} tenants`,
      fixableInForm: true,
    });

  if (lease.endDate && lease.endDate.slice(0, 10) <= today)
    blockers.push({
      message: "The end date has already passed",
      fixableInForm: true,
    });

  if (room?.roomStatus === "maintenance")
    blockers.push({
      message: "The room is under maintenance",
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

export const parseLeaseOrigin = (value: unknown): LeaseOrigin | undefined =>
  value === LeaseOrigin.Room ? value : undefined;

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
) => {
  if (!leftDate) return "Move-out date is required";
  if (leftDate < range.min || leftDate > range.max)
    return range.min === range.max
      ? `Move-out date must be ${range.min}`
      : `Move-out date must be between ${range.min} and ${range.max}`;
  return null;
};

export const validateJoinedDate = (
  joinedDate: string,
  lease: Pick<Lease, "startDate" | "endDate">,
) => {
  if (!joinedDate) return "Move-in date is required";
  const startDate = lease.startDate.slice(0, 10);
  const endDate = lease.endDate?.slice(0, 10);
  if (joinedDate < startDate)
    return `Move-in date must be on or after ${startDate}`;
  if (endDate && joinedDate >= endDate)
    return `Move-in date must be before ${endDate}`;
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
