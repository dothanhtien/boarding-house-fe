"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { PageTitle } from "@/components/common/PageTitle";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { Skeleton, SkeletonDetailPage } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { useProperty } from "@/features/properties/queries";
import { RoomLeasesSection } from "@/features/leases/components/RoomLeasesSection";
import { RoomAssetsSection } from "@/features/room-assets/components/RoomAssetsSection";
import { ROOM_CATEGORY_IMAGES } from "@/features/rooms/constants";
import { useRoom } from "@/features/rooms/queries";
import { parseRoomListQuery } from "@/features/rooms/utils";
import { SquarePen, Trash2 } from "lucide-react";
import { ChevronLeftIcon } from "@/icons";
import { formatCurrency } from "@/utils/currency";
import { DeleteRoomDialog } from "./DeleteRoomDialog";
import { AmenityIcon } from "./AmenityIcon";
import { RoomStatusIndicator } from "./RoomStatusIndicator";
import { RoomCategoryBadge } from "./RoomCategoryBadge";
import { Card } from "@/components/ui/card";

interface RoomDetailViewProps {
  propertyId?: string;
  roomId: string;
}

export function RoomDetailView({ propertyId, roomId }: RoomDetailViewProps) {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const router = useRouter();
  const listParams = parseRoomListQuery(useSearchParams());
  const [isDeleting, setIsDeleting] = useState(false);
  const { data: room, isLoading, error } = useRoom(roomId);
  const roomPropertyId = propertyId ?? room?.propertyId ?? "";
  const {
    data: property,
    isLoading: isPropertyLoading,
    error: propertyError,
  } = useProperty(roomPropertyId, {
    enabled: !!roomPropertyId,
  });

  const backPath = propertyId
    ? ROUTES.propertyDetail(propertyId)
    : ROUTES.rooms(listParams);
  const backLabel = propertyId
    ? property
      ? t("rooms.backToNamedProperty", { property: property.name })
      : t("rooms.backToProperty")
    : t("rooms.backToRooms");
  const editPath = propertyId
    ? ROUTES.editPropertyRoom(propertyId, roomId)
    : ROUTES.editRoom(roomId, listParams);
  const isRoomInProperty = !propertyId || room?.propertyId === propertyId;

  return (
    <div>
      <PageTitle
        title={
          room && isRoomInProperty
            ? t("common.roomNumber", { number: room.roomNumber })
            : t("common.fields.room")
        }
      />

      <Link
        href={backPath}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ChevronLeftIcon className="h-5 w-5" />
        {backLabel}
      </Link>

      {isLoading && <SkeletonDetailPage infoCount={10} extraCards={2} />}

      {error && !isLoading && (
        <p className="text-error-500 text-sm">
          {localizeApiError(error).message}
        </p>
      )}

      {room && !isRoomInProperty && (
        <p className="text-error-500 text-sm">{t("rooms.notInProperty")}</p>
      )}

      {room && isRoomInProperty && (
        <div className="space-y-6">
          <Card className="relative">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="relative z-10">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  {t("common.roomNumber", { number: room.roomNumber })}
                </h4>
                <div className="mt-2 flex items-center gap-2">
                  <RoomCategoryBadge category={room.roomCategory} />
                  {room.floorNumber != null && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {t("rooms.floorValue", { floor: room.floorNumber })}
                    </span>
                  )}
                </div>

                <p className="mt-5 mb-1 text-3xl font-medium text-gray-800 dark:text-white/90">
                  {formatCurrency(room.monthlyRent)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t("rooms.monthlyRent")}
                </p>

                <RoomStatusIndicator
                  status={room.roomStatus}
                  className="mt-5"
                />
              </div>

              <div className="relative z-10 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={editPath}
                  className="shadow-theme-xs inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-800 sm:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                >
                  <SquarePen className="h-4 w-4" aria-hidden />
                  {t("common.actions.edit")}
                </Link>
                <button
                  type="button"
                  onClick={() => setIsDeleting(true)}
                  className="shadow-theme-xs bg-error-500 hover:bg-error-600 focus-visible:ring-error-500/20 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition focus-visible:ring-3 focus-visible:outline-hidden sm:w-auto"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                  {t("common.actions.delete")}
                </button>
              </div>
            </div>

            <Image
              src={ROOM_CATEGORY_IMAGES[room.roomCategory]}
              alt=""
              width={200}
              height={165}
              unoptimized
              priority
              className="pointer-events-none absolute -end-5 -bottom-2 hidden sm:block lg:-end-6 rtl:-scale-x-100"
            />
          </Card>

          <Card>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <h4 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-6 dark:text-white/90">
                  {t("rooms.details")}
                </h4>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-7 xl:grid-cols-3">
                  <InfoItem
                    label={t("common.fields.property")}
                    value={
                      property ? (
                        <Link
                          href={ROUTES.propertyDetail(property.id)}
                          className="text-brand-500 hover:text-brand-600 hover:underline"
                        >
                          {property.name}
                        </Link>
                      ) : isPropertyLoading ? (
                        <>
                          <Skeleton inline className="h-4 w-28" />
                          <span className="sr-only">{t("common.loading")}</span>
                        </>
                      ) : propertyError ? (
                        <span className="text-error-500">
                          {t("rooms.propertyLoadFailed")}
                        </span>
                      ) : null
                    }
                  />
                  <InfoItem label={t("rooms.number")} value={room.roomNumber} />
                  <InfoItem
                    label={t("rooms.categoryLabel")}
                    value={t(`rooms.category.${room.roomCategory}`)}
                  />
                  <InfoItem label={t("rooms.floor")} value={room.floorNumber} />
                  <InfoItem
                    label={t("rooms.area")}
                    value={room.area != null ? `${room.area} m²` : null}
                  />
                  <InfoItem label={t("rooms.capacity")} value={room.capacity} />
                  <InfoItem
                    label={t("rooms.monthlyRent")}
                    value={formatCurrency(room.monthlyRent)}
                  />
                  <InfoItem
                    label={t("rooms.depositAmount")}
                    value={formatCurrency(room.depositAmount)}
                  />
                  <InfoItem
                    label={t("common.fields.createdAt")}
                    value={formatDate(room.createdAt)}
                  />
                  <InfoItem
                    label={t("common.fields.updatedAt")}
                    value={formatDate(room.updatedAt)}
                  />
                </div>

                <div className="mt-4 lg:mt-7">
                  <InfoItem
                    label={t("common.fields.note")}
                    value={
                      room.note && (
                        <span className="whitespace-pre-line">{room.note}</span>
                      )
                    }
                  />
                </div>
              </div>
            </div>
          </Card>

          <RoomLeasesSection roomId={room.id} />

          <Card>
            <div className="mb-5 flex items-center gap-3 lg:mb-6">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {t("rooms.amenities.title")}
              </h4>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                ({room.amenities.length})
              </span>
            </div>

            {room.amenities.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("rooms.amenities.none")}
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {room.amenities.map((amenity) => {
                  return (
                    <li
                      key={amenity.id}
                      className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-800"
                    >
                      <AmenityIcon
                        icon={amenity.icon}
                        className="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400"
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800 dark:text-white/90">
                        {amenity.name}
                      </span>
                      {amenity.quantity != null && (
                        <span className="shrink-0 text-sm text-gray-500 dark:text-gray-400">
                          × {amenity.quantity}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <RoomAssetsSection roomId={room.id} assets={room.assets} />
        </div>
      )}

      {room && isDeleting && (
        <DeleteRoomDialog
          room={room}
          onClose={() => setIsDeleting(false)}
          onDeleted={() => router.push(backPath)}
        />
      )}
    </div>
  );
}
