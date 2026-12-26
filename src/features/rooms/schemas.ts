import { z } from "zod";
import type { AppTranslator } from "@/i18n/translator";
import { money } from "@/utils/schemas";

const optionalWholeNumber = (label: string, min: number, t: AppTranslator) =>
  z
    .string()
    .refine((value) => value === "" || /^\d+$/.test(value), {
      message: t("rooms.errors.wholeNumber", { label }),
    })
    .refine((value) => value === "" || Number(value) >= min, {
      message:
        min === 0
          ? t("validation.money.notNegative", { label })
          : t("rooms.errors.atLeast", { label, min }),
    });

const optionalPositiveNumber = (label: string, t: AppTranslator) =>
  z.string().refine(
    (value) => {
      if (value === "") return true;
      return !Number.isNaN(Number(value)) && Number(value) > 0;
    },
    t("validation.money.positive", { label }),
  );

const buildRoomBaseSchema = (t: AppTranslator) =>
  z.object({
    roomNumber: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("rooms.number") }))
      .max(20, t("validation.tooLong", { label: t("rooms.number"), max: 20 })),
    roomCategory: z.enum(["standard", "studio", "duplex", "apartment"]),
    floorNumber: optionalWholeNumber(t("rooms.floorNumber"), 0, t),
    area: optionalPositiveNumber(t("rooms.area"), t),
    capacity: optionalWholeNumber(t("rooms.capacity"), 1, t),
    monthlyRent: money(
      t("rooms.monthlyRent"),
      { required: false, allowZero: false },
      t,
    ),
    depositAmount: money(
      t("rooms.depositAmount"),
      { required: false, allowZero: true },
      t,
    ),
    note: z.string(),
  });

export const MAX_ROOM_AMENITIES = 20;

const buildRoomAmenitySchema = (t: AppTranslator) =>
  z.object({
    amenityId: z.string().optional(),
    name: z
      .string()
      .trim()
      .min(1, t("validation.required", { label: t("common.fields.name") }))
      .max(
        100,
        t("validation.tooLong", { label: t("common.fields.name"), max: 100 }),
      ),
    quantity: z
      .string()
      .refine(
        (value) => value === "" || (/^\d+$/.test(value) && Number(value) >= 1),
        { message: t("rooms.errors.quantityInvalid") },
      ),
    icon: z.string(),
  });

export type RoomAmenityFormValue = z.infer<
  ReturnType<typeof buildRoomAmenitySchema>
>;

const buildRoomAmenitiesSchema = (t: AppTranslator) =>
  z
    .array(buildRoomAmenitySchema(t))
    .max(
      MAX_ROOM_AMENITIES,
      t("rooms.errors.tooManyAmenities", { max: MAX_ROOM_AMENITIES }),
    )
    .superRefine((amenities, ctx) => {
      const seen = new Set<string>();
      amenities.forEach((amenity, index) => {
        const name = amenity.name.trim();
        if (name === "") return;
        if (seen.has(name)) {
          ctx.addIssue({
            code: "custom",
            message: t("rooms.errors.duplicateAmenity"),
            path: [index, "name"],
          });
        }
        seen.add(name);
      });
    });

export type RoomAmenitiesFormValues = { amenities: RoomAmenityFormValue[] };

export const buildCreateRoomSchema = (t: AppTranslator) =>
  buildRoomBaseSchema(t).extend({
    propertyId: z
      .string()
      .min(1, t("validation.required", { label: t("common.fields.property") })),
    amenities: buildRoomAmenitiesSchema(t),
  });

export type CreateRoomFormValues = z.infer<
  ReturnType<typeof buildCreateRoomSchema>
>;

export const buildUpdateRoomSchema = (t: AppTranslator) =>
  buildRoomBaseSchema(t).extend({
    roomStatus: z.enum(["available", "reserved", "occupied", "maintenance"]),
    amenities: buildRoomAmenitiesSchema(t),
  });

export type UpdateRoomFormValues = z.infer<
  ReturnType<typeof buildUpdateRoomSchema>
>;
