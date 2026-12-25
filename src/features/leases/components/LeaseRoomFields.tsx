"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import Label from "@/components/form/Label";
import { SearchableSelect } from "@/components/form/SearchableSelect";
import { Select } from "@/components/form/Select";
import type { CreateLeaseFormValues } from "@/features/leases/schemas";
import { usePropertyLookup } from "@/features/properties/queries";
import { ROOM_STATUS_LABELS } from "@/features/rooms/constants";
import { useRooms } from "@/features/rooms/queries";

export const LeaseRoomFields: React.FC = () => {
  const t = useTranslations();
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CreateLeaseFormValues>();
  const [roomSearch, setRoomSearch] = useState("");
  const propertyId = watch("propertyId");

  const { data: properties = [], isLoading: isLoadingProperties } =
    usePropertyLookup();
  const { data: roomsData, isLoading: isLoadingRooms } = useRooms(
    {
      propertyId,
      search: roomSearch || undefined,
      pageSize: 20,
      sortBy: "roomNumber",
      sortOrder: "asc",
    },
    { enabled: !!propertyId },
  );

  const propertyOptions = properties.map((property) => ({
    value: property.id,
    label: property.name,
  }));
  const roomOptions = (roomsData?.items ?? []).map((room) => ({
    value: room.id,
    label: t("leases.form.roomOption", {
      number: room.roomNumber,
      status: ROOM_STATUS_LABELS[room.roomStatus],
    }),
  }));

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div>
        <Label htmlFor="propertyId">
          {t("common.fields.property")} <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="propertyId"
          control={control}
          render={({ field }) => (
            <Select
              id="propertyId"
              options={propertyOptions}
              placeholder={
                isLoadingProperties
                  ? t("common.loadingProperties")
                  : t("common.selectProperty")
              }
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                setValue("roomId", "", { shouldValidate: false });
                setValue("previousLeaseId", "");
                setValue("utilityServices", []);
              }}
            />
          )}
        />
      </div>
      <div>
        <Label htmlFor="roomId">
          {t("common.fields.room")} <span className="text-red-500">*</span>
        </Label>
        <Controller
          name="roomId"
          control={control}
          render={({ field }) =>
            propertyId ? (
              <SearchableSelect
                key={propertyId}
                id="roomId"
                options={roomOptions}
                value={field.value}
                placeholder={
                  isLoadingRooms
                    ? t("common.loadingRooms")
                    : t("leases.form.selectRoom")
                }
                searchPlaceholder={t("leases.form.searchRoom")}
                emptyMessage={t("leases.form.noRooms")}
                isLoading={isLoadingRooms}
                onSearchChange={setRoomSearch}
                onChange={(value) => {
                  field.onChange(value);
                  setValue("previousLeaseId", "");
                }}
                error={!!errors.roomId}
              />
            ) : (
              <Select
                id="roomId"
                options={[]}
                placeholder={t("leases.form.selectPropertyFirst")}
                value=""
                error={!!errors.roomId}
                onChange={() => {}}
              />
            )
          }
        />
        {errors.roomId && (
          <p className="text-error-500 mt-1.5 text-sm">
            {errors.roomId.message}
          </p>
        )}
      </div>
    </div>
  );
};
