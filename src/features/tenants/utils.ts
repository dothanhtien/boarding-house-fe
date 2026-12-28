import dayjs, { type Dayjs } from "dayjs";
import { ANY_STAY_STATUS, TenantStayStatus } from "./constants";
import type { TenantStay } from "./types";

export const isTenantStayStatus = (value: unknown): value is TenantStayStatus =>
  Object.values<unknown>(TenantStayStatus).includes(value);

/** `status` is undefined when any status is asked for. */
export const parseTenantListQuery = (query: URLSearchParams) => {
  const status = query.get("status");

  return {
    propertyId: query.get("propertyId") ?? "",
    status: isTenantStayStatus(status)
      ? status
      : status === ANY_STAY_STATUS
        ? undefined
        : TenantStayStatus.Current,
  };
};

/** A lease cancelled before it started leaves past stays that end in the future. */
export const isNeverMovedIn = (
  stay: Pick<TenantStay, "leftDate">,
  today: Dayjs = dayjs(),
) => !!stay.leftDate && dayjs(stay.leftDate).isAfter(today, "day");
