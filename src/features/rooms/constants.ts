import type { RoomCategory } from "./types";

export const ROOM_CATEGORIES: RoomCategory[] = [
  "standard",
  "studio",
  "duplex",
  "apartment",
];

export const RoomStatus = {
  Available: "available",
  Reserved: "reserved",
  Occupied: "occupied",
  Maintenance: "maintenance",
} as const;

export type RoomStatus = (typeof RoomStatus)[keyof typeof RoomStatus];

// https://undraw.co/illustrations
export const ROOM_CATEGORY_IMAGES: Record<RoomCategory, string> = {
  standard: "/images/rooms/standard.svg",
  studio: "/images/rooms/studio.svg",
  duplex: "/images/rooms/duplex.svg",
  apartment: "/images/rooms/apartment.svg",
};

export const ROOM_STATUS_INDICATOR_CLASSES: Record<
  RoomStatus,
  { ring: string; dot: string; text: string }
> = {
  available: {
    ring: "ring-success-500",
    dot: "bg-success-500",
    text: "text-success-500",
  },
  reserved: {
    ring: "ring-blue-light-500",
    dot: "bg-blue-light-500",
    text: "text-blue-light-500",
  },
  occupied: {
    ring: "ring-warning-500",
    dot: "bg-warning-500",
    text: "text-warning-500",
  },
  maintenance: {
    ring: "ring-error-500",
    dot: "bg-error-500",
    text: "text-error-500",
  },
};

export const RoomOrigin = {
  Property: "property",
} as const;

export type RoomOrigin = (typeof RoomOrigin)[keyof typeof RoomOrigin];
