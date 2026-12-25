"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useLocalizedSchema } from "@/i18n/translator";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import Form from "@/components/form/Form";
import Label from "@/components/form/Label";
import { Select } from "@/components/form/Select";
import Button from "@/components/ui/button/Button";
import { ROUTES } from "@/config/routeDefinition";
import type { ApiError } from "@/lib/axios";
import { applyApiFormErrors } from "@/utils/formErrors";
import { usePropertyLookup } from "@/features/properties/queries";
import { RoomOrigin } from "@/features/rooms/constants";
import { useCreateRoom } from "@/features/rooms/mutations";
import {
  buildCreateRoomSchema,
  type CreateRoomFormValues,
} from "@/features/rooms/schemas";
import { ChevronLeftIcon } from "@/icons";
import { RoomFormFields } from "./RoomFormFields";
import { RoomAmenitiesFields } from "./RoomAmenitiesFields";
import { Card } from "@/components/ui/card";

interface CreateRoomViewProps {
  initialPropertyId: string;
  origin?: RoomOrigin;
}

const DEFAULT_VALUES: CreateRoomFormValues = {
  propertyId: "",
  roomNumber: "",
  roomCategory: "standard",
  floorNumber: "",
  area: "",
  capacity: "",
  monthlyRent: "",
  depositAmount: "",
  note: "",
  amenities: [],
};

const toNullableNumber = (value: string) =>
  value === "" ? null : Number(value);

export function CreateRoomView({
  initialPropertyId,
  origin,
}: CreateRoomViewProps) {
  const t = useTranslations();
  const localizeApiError = useLocalizeApiError();
  const schema = useLocalizedSchema(buildCreateRoomSchema);
  const router = useRouter();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const {
    data: properties = [],
    isLoading: isLoadingProperties,
    isSuccess: isPropertyLookupLoaded,
    isFetching: isFetchingProperties,
    error: propertiesError,
  } = usePropertyLookup();
  const createRoomMutation = useCreateRoom();
  const isSubmitting =
    createRoomMutation.isPending || createRoomMutation.isSuccess;
  const form = useForm<CreateRoomFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...DEFAULT_VALUES, propertyId: initialPropertyId },
    mode: "all",
  });

  const isPropertyListReady = isPropertyLookupLoaded && !isFetchingProperties;
  const isKnownProperty = (id: string) =>
    properties.some((property) => property.id === id);
  const isUnknownInitialProperty =
    isPropertyListReady &&
    !!initialPropertyId &&
    !isKnownProperty(initialPropertyId);

  useEffect(() => {
    if (
      isUnknownInitialProperty &&
      form.getValues("propertyId") === initialPropertyId
    ) {
      form.setValue("propertyId", "");
    }
  }, [isUnknownInitialProperty, initialPropertyId, form]);

  const backToProperty =
    origin === RoomOrigin.Property &&
    !!initialPropertyId &&
    !isUnknownInitialProperty;
  const backPath = backToProperty
    ? ROUTES.propertyDetail(initialPropertyId)
    : ROUTES.rooms({
        propertyId:
          initialPropertyId && !isUnknownInitialProperty
            ? initialPropertyId
            : undefined,
      });
  const backPropertyName = backToProperty
    ? properties.find((property) => property.id === initialPropertyId)?.name
    : undefined;

  function onSubmit(values: CreateRoomFormValues) {
    if (isSubmitting) return;
    setGeneralError(null);

    if (isPropertyListReady && !isKnownProperty(values.propertyId)) {
      form.setError("propertyId", { message: t("rooms.form.invalidProperty") });
      return;
    }

    createRoomMutation.mutate(
      {
        propertyId: values.propertyId,
        roomNumber: values.roomNumber.trim(),
        roomCategory: values.roomCategory,
        floorNumber: toNullableNumber(values.floorNumber),
        area: toNullableNumber(values.area),
        capacity: toNullableNumber(values.capacity),
        monthlyRent: toNullableNumber(values.monthlyRent),
        depositAmount: toNullableNumber(values.depositAmount),
        note: values.note.trim() || null,
        amenities: values.amenities.map((amenity) => ({
          name: amenity.name.trim(),
          quantity: toNullableNumber(amenity.quantity),
          icon: amenity.icon || null,
        })),
      },
      {
        onSuccess: (room) => {
          toast.success(t("rooms.created"));
          router.push(
            origin === RoomOrigin.Property
              ? ROUTES.propertyRoomDetail(values.propertyId, room.id)
              : ROUTES.roomDetail(room.id),
          );
        },
        onError: (error: ApiError) => {
          applyApiFormErrors(
            localizeApiError(error),
            Object.keys(DEFAULT_VALUES) as (keyof CreateRoomFormValues)[],
            form.setError,
            setGeneralError,
          );
        },
      },
    );
  }

  return (
    <div>
      <PageTitle title={t("rooms.add")} />

      <Link
        href={backPath}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {backPropertyName
          ? t("rooms.backToNamedProperty", { property: backPropertyName })
          : backToProperty
            ? t("rooms.backToProperty")
            : t("rooms.backToRooms")}
      </Link>

      <Card>
        {propertiesError && (
          <p className="text-error-500 mb-5 text-sm">
            {localizeApiError(propertiesError).message}
          </p>
        )}
        {isUnknownInitialProperty && (
          <p className="text-error-500 mb-5 text-sm">
            {t("rooms.form.unknownProperty")}
          </p>
        )}

        <FormProvider {...form}>
          <Form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-5">
              <div>
                <h5 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  {t("rooms.form.information")}
                </h5>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t("rooms.form.createHint")}
                </p>
              </div>

              {generalError && (
                <p className="text-error-500 text-sm">{generalError}</p>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="propertyId">
                    {t("common.fields.property")}{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Controller
                    name="propertyId"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <>
                        <Select
                          id="propertyId"
                          options={properties.map((property) => ({
                            value: property.id,
                            label: property.name,
                          }))}
                          placeholder={
                            isLoadingProperties
                              ? t("common.loadingProperties")
                              : t("common.selectProperty")
                          }
                          value={field.value}
                          error={!!fieldState.error}
                          disabled={backToProperty}
                          onChange={field.onChange}
                        />
                        {fieldState.error && (
                          <p className="text-error-500 mt-1.5 text-sm">
                            {fieldState.error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>
              </div>

              <RoomFormFields />
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
              <RoomAmenitiesFields />
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => router.push(backPath)}
              >
                {t("common.actions.cancel")}
              </Button>
              <Button disabled={isSubmitting || isLoadingProperties}>
                {isSubmitting
                  ? t("common.actions.creating")
                  : t("rooms.create")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </Card>
    </div>
  );
}
