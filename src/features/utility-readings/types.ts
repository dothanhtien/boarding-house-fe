import type { ListQueryParams, PagedResult } from "@/types";
import type { LeaseStatus } from "@/features/leases/constants";
import type { RoomStatus } from "@/features/rooms/types";
import type { UtilityBillingMethod } from "@/features/utility-services/constants";
import type {
  MeterReadingConfidence,
  MeterReadingSuggestionIssue,
  UtilityReadingRoomStatus,
  UtilityReadingType,
} from "./constants";
import type { PixelFrame } from "./meterFrame";

export type UtilityReading = {
  id: string;
  roomId: string;
  serviceId: string;
  serviceName: string;
  unit: string;
  readOn: string;
  type: UtilityReadingType;
  readingMonth: string | null;
  billedLeaseId: string | null;
  billedLeaseCode: string | null;
  previousValue: number | null;
  currentValue: number;
  consumption: number | null;
  imageUrl: string | null;
  createdAt: string;
  createdBy: string;
  invoiceId: string | null;
  invoiceNumber: string | null;
};

export type UtilityReadingSummary = Pick<
  UtilityReading,
  "id" | "type" | "readOn" | "readingMonth" | "currentValue"
>;

export type UtilityReadingRoomLease = {
  leaseId: string;
  leaseCode: string;
  status: LeaseStatus;
};

export type UtilityReadingRoomListItem = {
  roomId: string;
  roomNumber: string;
  roomStatus: RoomStatus;
  lease: UtilityReadingRoomLease | null;
  pendingMoveOutLease: UtilityReadingRoomLease | null;
  meterCount: number;
  recordedCount: number;
  status: UtilityReadingRoomStatus;
};

export type GetUtilityReadingRoomsParams = Omit<ListQueryParams, "isActive"> & {
  readingMonth: string;
  recorded?: boolean;
};

export type GetUtilityReadingRoomsResponse =
  PagedResult<UtilityReadingRoomListItem>;

export type UtilityReadingRoomMeter = {
  serviceId: string;
  serviceName: string;
  unit: string;
  latest: UtilityReadingSummary | null;
  reading: UtilityReading | null;
  billedLeaseId: string | null;
  pendingMoveOutLeaseId: string | null;
  effectiveUnitPrice: number | null;
};

export type UtilityReadingRoomCharge = {
  serviceId: string;
  serviceName: string;
  billingMethod: UtilityBillingMethod;
  unit: string;
  unitPrice: number;
  quantity: number;
  amount: number;
};

export type UtilityReadingRoomMeters = {
  roomId: string;
  roomNumber: string;
  roomStatus: RoomStatus;
  readingMonth: string | null;
  lease: UtilityReadingRoomLease | null;
  pendingMoveOutLease: UtilityReadingRoomLease | null;
  meters: UtilityReadingRoomMeter[];
  otherCharges: UtilityReadingRoomCharge[];
};

export type RecordUtilityReadingItem = {
  serviceId: string;
  currentValue: number;
  previousValue?: number;
};

type RecordRoomUtilityReadingsBase = {
  readOn?: string;
  items: RecordUtilityReadingItem[];
};

export type RecordRoomUtilityReadingsPayload =
  | (RecordRoomUtilityReadingsBase & {
      type: typeof UtilityReadingType.Periodic;
      readingMonth: string;
    })
  | (RecordRoomUtilityReadingsBase & {
      type: typeof UtilityReadingType.MoveIn;
    })
  | (RecordRoomUtilityReadingsBase & {
      type: typeof UtilityReadingType.MoveOut;
      leaseId: string;
    });

export type GetLeaseUtilityReadingsParams = {
  serviceId?: string;
  invoiced?: boolean;
  page?: number;
  pageSize?: number;
};

export type GetLeaseUtilityReadingsResponse = PagedResult<UtilityReading>;

export type RecognizeMeterReadingPayload = {
  serviceId: string;
  photo: File;
  frame: PixelFrame;
};

export type MeterReadingSuggestion = {
  serviceId: string;
  suggestedValue: number | null;
  confidence: MeterReadingConfidence | null;
  issue: MeterReadingSuggestionIssue | null;
  previousValue: number | null;
};
