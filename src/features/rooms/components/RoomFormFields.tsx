"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Controller, useFormContext } from "react-hook-form";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import { Select } from "@/components/form/Select";
import { ROOM_CATEGORIES, RoomStatus } from "@/features/rooms/constants";
import type { UpdateRoomFormValues } from "@/features/rooms/schemas";

interface RoomFormFieldsProps {
  showStatus?: boolean;
}

export const RoomFormFields: React.FC<RoomFormFieldsProps> = ({
  showStatus = false,
}) => {
  const t = useTranslations();
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<UpdateRoomFormValues>();

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="roomNumber">
            {t("rooms.number")} <span className="text-red-500">*</span>
          </Label>
          <Input
            id="roomNumber"
            type="text"
            error={!!errors.roomNumber}
            hint={errors.roomNumber?.message}
            {...register("roomNumber")}
          />
        </div>
        <div>
          <Label htmlFor="floorNumber">{t("rooms.floor")}</Label>
          <Input
            id="floorNumber"
            type="number"
            min={0}
            error={!!errors.floorNumber}
            hint={errors.floorNumber?.message}
            {...register("floorNumber")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="roomCategory">{t("rooms.categoryLabel")}</Label>
          <Controller
            name="roomCategory"
            control={control}
            render={({ field }) => (
              <Select
                options={ROOM_CATEGORIES.map((value) => ({
                  value,
                  label: t(`rooms.category.${value}`),
                }))}
                placeholder={t("rooms.form.selectCategory")}
                value={field.value}
                error={!!errors.roomCategory}
                onChange={field.onChange}
              />
            )}
          />
          {errors.roomCategory && (
            <p className="text-error-500 mt-1.5 text-sm">
              {errors.roomCategory.message}
            </p>
          )}
        </div>
        {showStatus && (
          <div>
            <Label htmlFor="roomStatus">{t("common.fields.status")}</Label>
            <Controller
              name="roomStatus"
              control={control}
              render={({ field }) => (
                <Select
                  options={Object.values(RoomStatus).map((value) => ({
                    value,
                    label: t(`rooms.status.${value}`),
                  }))}
                  placeholder={t("rooms.form.selectStatus")}
                  value={field.value}
                  error={!!errors.roomStatus}
                  onChange={field.onChange}
                />
              )}
            />
            {errors.roomStatus && (
              <p className="text-error-500 mt-1.5 text-sm">
                {errors.roomStatus.message}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="area">{t("rooms.areaWithUnit")}</Label>
          <Input
            id="area"
            type="number"
            step={0.01}
            error={!!errors.area}
            hint={errors.area?.message}
            {...register("area")}
          />
        </div>
        <div>
          <Label htmlFor="capacity">{t("rooms.capacity")}</Label>
          <Input
            id="capacity"
            type="number"
            min={1}
            error={!!errors.capacity}
            hint={errors.capacity?.message}
            {...register("capacity")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="monthlyRent">{t("rooms.monthlyRent")}</Label>
          <Input
            id="monthlyRent"
            type="number"
            step={0.01}
            error={!!errors.monthlyRent}
            hint={errors.monthlyRent?.message}
            {...register("monthlyRent")}
          />
        </div>
        <div>
          <Label htmlFor="depositAmount">{t("rooms.depositAmount")}</Label>
          <Input
            id="depositAmount"
            type="number"
            step={0.01}
            error={!!errors.depositAmount}
            hint={errors.depositAmount?.message}
            {...register("depositAmount")}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="note">{t("common.fields.note")}</Label>
        <Controller
          name="note"
          control={control}
          render={({ field }) => (
            <TextArea
              value={field.value}
              onChange={field.onChange}
              error={!!errors.note}
              hint={errors.note?.message}
            />
          )}
        />
      </div>
    </>
  );
};
