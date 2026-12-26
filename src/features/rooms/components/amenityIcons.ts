import {
  AirVent,
  ArrowUpDown,
  Bath,
  BedDouble,
  Bike,
  Cctv,
  CircleCheck,
  CookingPot,
  DoorOpen,
  Dumbbell,
  Fan,
  Heater,
  KeyRound,
  LampDesk,
  Microwave,
  PawPrint,
  Refrigerator,
  ShieldCheck,
  Shirt,
  ShowerHead,
  Sofa,
  Sparkles,
  SquareParking,
  Sun,
  Toilet,
  Trees,
  Tv,
  WashingMachine,
  WavesLadder,
  Wifi,
  type LucideIcon,
} from "lucide-react";

export const ROOM_AMENITY_ICON_OPTIONS = [
  { key: "wifi", icon: Wifi },
  { key: "air-conditioner", icon: AirVent },
  { key: "fan", icon: Fan },
  { key: "heater", icon: Heater },
  { key: "water-heater", icon: ShowerHead },
  { key: "tv", icon: Tv },
  { key: "refrigerator", icon: Refrigerator },
  { key: "microwave", icon: Microwave },
  { key: "washing-machine", icon: WashingMachine },
  { key: "kitchen", icon: CookingPot },
  { key: "bed", icon: BedDouble },
  { key: "sofa", icon: Sofa },
  { key: "wardrobe", icon: Shirt },
  { key: "desk", icon: LampDesk },
  { key: "private-bathroom", icon: Bath },
  { key: "toilet", icon: Toilet },
  { key: "balcony", icon: Sun },
  { key: "garden", icon: Trees },
  { key: "parking", icon: SquareParking },
  { key: "motorbike-parking", icon: Bike },
  { key: "elevator", icon: ArrowUpDown },
  { key: "private-entrance", icon: DoorOpen },
  { key: "keyless-entry", icon: KeyRound },
  { key: "security-camera", icon: Cctv },
  { key: "security", icon: ShieldCheck },
  { key: "cleaning", icon: Sparkles },
  { key: "gym", icon: Dumbbell },
  { key: "swimming-pool", icon: WavesLadder },
  { key: "pet-friendly", icon: PawPrint },
] as const satisfies { key: string; icon: LucideIcon }[];

export type RoomAmenityIconOption = (typeof ROOM_AMENITY_ICON_OPTIONS)[number];

const ICONS_BY_KEY = new Map<string, RoomAmenityIconOption>(
  ROOM_AMENITY_ICON_OPTIONS.map((option) => [option.key, option]),
);

export const DEFAULT_AMENITY_ICON: LucideIcon = CircleCheck;

export function getAmenityIconOption(key: string | null | undefined) {
  return key ? ICONS_BY_KEY.get(key) : undefined;
}

export function getAmenityIcon(key: string | null | undefined): LucideIcon {
  return getAmenityIconOption(key)?.icon ?? DEFAULT_AMENITY_ICON;
}
