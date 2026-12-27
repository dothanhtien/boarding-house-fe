import dayjs from "dayjs";
import type { AppTranslator } from "@/i18n/translator";
import { DateFormat, DateStyle, type FormatDate } from "@/utils/date";
import {
  MonthFormat,
  formatMonth,
  getCurrentUtcMonth,
  getMonthOptions,
  toBillingMonth,
} from "@/utils/month";
import {
  MeterCellState,
  READING_MONTH_DEFAULT_SWITCH_DAY,
  READING_MONTH_LOOKBACK,
  UtilityReadingRoomStatus,
  UtilityReadingType,
} from "./constants";
import { LeaseStatus } from "@/features/leases/constants";
import type { Lease } from "@/features/leases/types";
import type {
  GetLeaseUtilityReadingsResponse,
  RecordRoomUtilityReadingsPayload,
  RecordUtilityReadingItem,
  UtilityReading,
  UtilityReadingRoomListItem,
  UtilityReadingRoomMeter,
  UtilityReadingRoomMeters,
} from "./types";

const utcNow = () => dayjs.utc();

export const getCurrentReadingMonth = getCurrentUtcMonth;

export function getDefaultReadingMonth(today = utcNow()) {
  const month =
    today.date() >= READING_MONTH_DEFAULT_SWITCH_DAY
      ? today.add(1, "month")
      : today;
  return month.format(MonthFormat.Value);
}

export function formatInvoiceMonth(month: string) {
  const invoiceMonth = dayjs(toBillingMonth(month));
  return {
    invoice: invoiceMonth.format(MonthFormat.Display),
    usage: invoiceMonth.subtract(1, "month").format(MonthFormat.Display),
  };
}

export function getReadingMonthOptions(t: AppTranslator, today = utcNow()) {
  return getMonthOptions({
    today,
    lookback: READING_MONTH_LOOKBACK,
    formatLabel: (value) => {
      const { invoice, usage } = formatInvoiceMonth(value);
      return t("utilityReadings.invoiceUsage", { invoice, usage });
    },
  });
}

export const isSelectableReadingMonth = (month: string, today = utcNow()) =>
  getMonthOptions({ today, lookback: READING_MONTH_LOOKBACK }).some(
    (option) => option.value === month,
  );

export const parseUtilityReadingListQuery = (query: URLSearchParams) => {
  const month = query.get("month");
  return {
    propertyId: query.get("propertyId") ?? "",
    month: month && isSelectableReadingMonth(month) ? month : "",
    notDone: query.get("notDone") === "1",
  };
};

const lastDayOfMonth = (readingMonth: string) =>
  dayjs(readingMonth).endOf("month").format(DateFormat.Date);

export function getReadOnRange(
  readingMonth: string,
  today: string,
  latestReadOn?: string,
) {
  const month = dayjs(readingMonth);
  const lastDay = lastDayOfMonth(readingMonth);
  const monthStart = month.subtract(1, "month").format(DateFormat.Date);
  return {
    min: latestReadOn && latestReadOn > monthStart ? latestReadOn : monthStart,
    max: lastDay < today ? lastDay : today,
  };
}

export function validateReadOn(
  readOn: string,
  readingMonth: string,
  today: string,
  t: AppTranslator,
  formatDate: FormatDate,
  latestReadOn?: string,
): string | undefined {
  const { min, max } = getReadOnRange(readingMonth, today, latestReadOn);
  const date = readOn || today;
  if (date >= min && date <= max) return undefined;
  const range = {
    min: formatDate(min, DateStyle.Date),
    max: formatDate(max, DateStyle.Date),
  };
  return readOn
    ? t("utilityReadings.errors.dateRange", range)
    : t("utilityReadings.errors.todayOutside", range);
}

export function parseMeterValue(input: string): number | undefined {
  const value = input.trim().replace(",", ".");
  if (value === "") return undefined;
  return /^\d+(\.\d*)?$/.test(value) ? Number(value) : NaN;
}

const meterValueFormatter = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 2,
  useGrouping: false,
});

export function formatMeterValue(value: number | null | undefined) {
  return value === null || value === undefined
    ? "—"
    : meterValueFormatter.format(value);
}

export const cellKey = (roomId: string, serviceId: string) =>
  `${roomId}:${serviceId}`;

export function getMeterCellState(
  meter: UtilityReadingRoomMeter,
  readingMonth: string,
): MeterCellState {
  if (meter.reading) return MeterCellState.Recorded;
  if (meter.pendingMoveOutLeaseId) return MeterCellState.Blocked;
  const { latest } = meter;
  if (!latest) return MeterCellState.First;
  const isLater =
    latest.type === UtilityReadingType.Periodic
      ? !!latest.readingMonth && latest.readingMonth > readingMonth
      : latest.readOn > lastDayOfMonth(readingMonth);
  return isLater ? MeterCellState.Superseded : MeterCellState.Editable;
}

export const isInputState = (state: MeterCellState) =>
  state === MeterCellState.First || state === MeterCellState.Editable;

export const canDeleteReading = (meter: UtilityReadingRoomMeter) =>
  !!meter.reading &&
  meter.latest?.id === meter.reading.id &&
  !meter.reading.invoiceId;

export const computeUsage = (current: number, previous: number) =>
  Math.round((current - previous) * 100) / 100;

export const computeAmount = (usage: number, unitPrice: number) =>
  Math.round(usage * unitPrice);

export type MeterCell = {
  key: string;
  meter: UtilityReadingRoomMeter;
  state: MeterCellState;
};

export const buildMeterCells = (
  room: UtilityReadingRoomMeters,
  readingMonth: string,
): MeterCell[] =>
  room.meters.map((meter) => ({
    key: cellKey(room.roomId, meter.serviceId),
    meter,
    state: getMeterCellState(meter, readingMonth),
  }));

export function getLatestMoveReadOn(cells: MeterCell[]): string | undefined {
  let latestReadOn: string | undefined;
  for (const { meter, state } of cells) {
    const { latest } = meter;
    if (
      !isInputState(state) ||
      !latest ||
      latest.type === UtilityReadingType.Periodic
    )
      continue;
    if (!latestReadOn || latest.readOn > latestReadOn)
      latestReadOn = latest.readOn;
  }
  return latestReadOn;
}

export function formatReadingPeriod(
  reading: Pick<UtilityReading, "type" | "readingMonth" | "readOn">,
  t: AppTranslator,
  formatDate: FormatDate,
) {
  if (reading.type === UtilityReadingType.Periodic && reading.readingMonth) {
    return formatMonth(reading.readingMonth);
  }
  return `${t(`utilityReadings.type.${reading.type}`)} · ${formatDate(reading.readOn, DateStyle.Date)}`;
}

export const isRoomDone = (room: UtilityReadingRoomListItem) =>
  room.status === UtilityReadingRoomStatus.Recorded ||
  room.status === UtilityReadingRoomStatus.NoMeters;

export type CellDraft = { currentValue: string; previousValue: string };

export type CellErrors = {
  row?: string;
  currentValue?: string;
  previousValue?: string;
};

export const hasCellErrors = (errors: CellErrors | undefined) =>
  !!errors && Object.values(errors).some(Boolean);

const MAX_INTEGER_DIGITS = 13;

function validateMeterNumber(
  input: string,
  t: AppTranslator,
): {
  value?: number;
  error?: string;
} {
  const value = parseMeterValue(input);
  if (value === undefined) return {};
  if (Number.isNaN(value))
    return { error: t("utilityReadings.errors.invalidNumber") };

  const [integerPart, fractionPart = ""] = input
    .trim()
    .replace(",", ".")
    .split(".");
  if (fractionPart.length > 2) {
    return { error: t("utilityReadings.errors.decimals") };
  }
  if (integerPart.replace(/^0+(?=\d)/, "").length > MAX_INTEGER_DIGITS) {
    return { error: t("utilityReadings.errors.tooLarge") };
  }
  return { value };
}

export function validateCell(
  meter: UtilityReadingRoomMeter,
  draft: CellDraft | undefined,
  readOn: string,
  t: AppTranslator,
  formatDate: FormatDate,
): CellErrors {
  if (!draft) return {};

  const errors: CellErrors = {};
  const current = validateMeterNumber(draft.currentValue, t);
  const start = meter.latest
    ? {}
    : validateMeterNumber(draft.previousValue ?? "", t);

  if (current.error) errors.currentValue = current.error;
  if (start.error) errors.previousValue = start.error;
  if (errors.currentValue || errors.previousValue) return errors;

  if (current.value === undefined) {
    if (start.value !== undefined) {
      errors.currentValue = t("utilityReadings.errors.currentRequired");
    }
    return errors;
  }

  if (meter.latest) {
    if (current.value < meter.latest.currentValue) {
      errors.currentValue = t("utilityReadings.errors.atLeast", {
        min: formatMeterValue(meter.latest.currentValue),
      });
    }
    if (readOn && meter.latest.readOn > readOn) {
      errors.row = t("utilityReadings.errors.laterReading", {
        date: formatDate(meter.latest.readOn, DateStyle.Date),
      });
    }
  } else if (start.value !== undefined && start.value > current.value) {
    errors.previousValue = t("utilityReadings.errors.startTooLarge");
  }

  return errors;
}

export function buildRoomItems(
  cells: MeterCell[],
  drafts: Record<string, CellDraft>,
) {
  const items: RecordUtilityReadingItem[] = [];
  const cellKeys: string[] = [];

  for (const { key, meter, state } of cells) {
    const draft = drafts[key];
    if (!draft || !isInputState(state)) continue;

    const currentValue = parseMeterValue(draft.currentValue);
    if (currentValue === undefined) continue;

    const previousValue =
      state === MeterCellState.First
        ? parseMeterValue(draft.previousValue)
        : undefined;

    items.push({
      serviceId: meter.serviceId,
      currentValue,
      ...(previousValue !== undefined && { previousValue }),
    });
    cellKeys.push(key);
  }

  return { items, cellKeys };
}

const ITEM_ERROR_KEY = /^items\[(\d+)\](?:\.(\w+))?$/i;

export function mapItemErrors(
  errors: Record<string, string[]>,
  cellKeys: string[],
) {
  const cellErrors: Record<string, CellErrors> = {};
  const generalErrors: string[] = [];

  for (const [key, messages] of Object.entries(errors)) {
    const message = messages[0];
    if (!message) continue;

    const match = ITEM_ERROR_KEY.exec(key);
    const target = match ? cellKeys[Number(match[1])] : undefined;
    if (!match || !target) {
      generalErrors.push(message);
      continue;
    }

    const field = match[2]?.toLowerCase();
    const slot: keyof CellErrors =
      field === "currentvalue"
        ? "currentValue"
        : field === "previousvalue"
          ? "previousValue"
          : "row";
    cellErrors[target] = { ...cellErrors[target], [slot]: message };
  }

  return { cellErrors, generalErrors };
}

export type MoveReadingType =
  typeof UtilityReadingType.MoveIn | typeof UtilityReadingType.MoveOut;

export const buildMoveMeterCells = (
  room: UtilityReadingRoomMeters,
): MeterCell[] =>
  room.meters.map((meter) => ({
    key: cellKey(room.roomId, meter.serviceId),
    meter,
    state: meter.latest ? MeterCellState.Editable : MeterCellState.First,
  }));

export function getMoveReadOnMin(
  meters: Pick<UtilityReadingRoomMeter, "latest">[],
): string | undefined {
  let min: string | undefined;
  for (const { latest } of meters) {
    if (latest && (!min || latest.readOn > min)) min = latest.readOn;
  }
  return min;
}

export function validateMoveReadOn(
  readOn: string,
  min: string | undefined,
  today: string,
  t: AppTranslator,
  formatDate: FormatDate,
): string | undefined {
  const date = readOn || today;
  if (date > today) return t("utilityReadings.errors.dateInFuture");
  if (min && date < min)
    return t("utilityReadings.errors.laterReadingFrom", {
      min: formatDate(min, DateStyle.Date),
    });
  return undefined;
}

export function toMoveReadingsPayload(
  type: MoveReadingType,
  {
    leaseId,
    readOn,
    items,
  }: { leaseId: string; readOn: string; items: RecordUtilityReadingItem[] },
): RecordRoomUtilityReadingsPayload {
  const base = { ...(readOn && { readOn }), items };
  return type === UtilityReadingType.MoveOut
    ? { ...base, type, leaseId }
    : { ...base, type };
}

export function getLeaseMoveOutDate(
  lease: Pick<Lease, "status" | "endDate" | "terminatedAt" | "tenants">,
): string | undefined {
  let latest: string | undefined;
  for (const { leftDate } of lease.tenants) {
    const date = leftDate?.slice(0, 10);
    if (date && (!latest || date > latest)) latest = date;
  }
  if (latest) return latest;
  if (lease.status === LeaseStatus.Expired) return lease.endDate?.slice(0, 10);
  if (lease.status === LeaseStatus.Terminated)
    return lease.terminatedAt?.slice(0, 10);
  return undefined;
}

export const needsMoveOut = (
  lease: Pick<Lease, "status">,
  readings: GetLeaseUtilityReadingsResponse,
  renewed: boolean,
  meteredServiceIds: string[],
) => {
  if (
    (lease.status !== LeaseStatus.Terminated &&
      lease.status !== LeaseStatus.Expired) ||
    renewed ||
    meteredServiceIds.length === 0
  )
    return false;
  const movedOut = new Set(
    readings.items
      .filter((reading) => reading.type === UtilityReadingType.MoveOut)
      .map((reading) => reading.serviceId),
  );
  if (movedOut.size === 0) return true;
  return meteredServiceIds.some((serviceId) => !movedOut.has(serviceId));
};

export const canRecordMoveIn = (
  lease: Pick<Lease, "status" | "previousLeaseId">,
  readings: GetLeaseUtilityReadingsResponse,
  room: Pick<UtilityReadingRoomMeters, "meters">,
) =>
  lease.status === LeaseStatus.Active &&
  !lease.previousLeaseId &&
  readings.totalItems === 0 &&
  room.meters.some((meter) => meter.latest?.type !== UtilityReadingType.MoveIn);
