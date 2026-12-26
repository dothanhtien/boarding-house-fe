"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import { HttpStatus } from "@/enums/httpStatus";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClipboardPlus, SquarePen } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { Drawer } from "@/components/ui/drawer/Drawer";
import { SkeletonInfoGrid } from "@/components/ui/skeleton";
import {
  ImageViewer,
  type ImageViewerItem,
} from "@/components/ui/image-viewer/ImageViewer";
import { InfoItem } from "@/components/ui/info-item/InfoItem";
import { roomKeys } from "@/features/rooms/queries";
import { useRoomAssetConditionHistories } from "@/features/room-assets/queries";
import type { RoomDetailsAsset } from "@/features/room-assets/types";
import { formatCurrency } from "@/utils/currency";
import { DateStyle } from "@/utils/date";
import { AssetConditionBadge } from "./AssetConditionBadge";
import { ConditionHistoryTimeline } from "./ConditionHistoryTimeline";
import { CurrentConditionEditor } from "./CurrentConditionEditor";
import { EditRoomAssetModal } from "./EditRoomAssetModal";
import { RecordConditionModal } from "./RecordConditionModal";

interface RoomAssetDetailDrawerProps {
  asset: RoomDetailsAsset;
  splitFromName?: string;
  onClose: () => void;
}

export const RoomAssetDetailDrawer: React.FC<RoomAssetDetailDrawerProps> = ({
  asset,
  splitFromName,
  onClose,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [viewer, setViewer] = useState<{
    images: ImageViewerItem[];
    index: number;
  } | null>(null);
  const {
    data: histories,
    isLoading,
    error,
  } = useRoomAssetConditionHistories(asset.roomId, asset.id);

  useEffect(() => {
    if (error?.status !== HttpStatus.NotFound) return;
    toast.error(t("roomAssets.missing"));
    queryClient.invalidateQueries({ queryKey: roomKeys.detail(asset.roomId) });
    onClose();
  }, [error, asset.roomId, queryClient, onClose, t]);

  const latest = histories?.[0];

  return (
    <>
      <Drawer
        isOpen
        onClose={onClose}
        title={
          <div className="flex min-w-0 items-center gap-3">
            <h4 className="truncate text-lg font-semibold text-gray-800 dark:text-white/90">
              {asset.name}
            </h4>
            <AssetConditionBadge condition={asset.condition} />
          </div>
        }
      >
        <div className="space-y-8">
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h5 className="text-base font-semibold text-gray-800 dark:text-white/90">
                {t("roomAssets.information")}
              </h5>
              <Button
                type="button"
                size="sm"
                variant="outline"
                startIcon={<SquarePen className="h-4 w-4" aria-hidden />}
                onClick={() => setIsEditing(true)}
              >
                {t("roomAssets.editInfo")}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InfoItem
                label={t("common.fields.quantity")}
                value={asset.quantity}
              />
              <InfoItem
                label={t("roomAssets.unitPrice")}
                value={formatCurrency(asset.purchaseUnitPrice)}
              />
              <InfoItem
                label={t("roomAssets.purchaseDate")}
                value={formatDate(asset.purchaseDate, DateStyle.Date)}
              />
              <InfoItem
                label={t("roomAssets.addedAt")}
                value={formatDate(asset.createdAt)}
              />
              {asset.splitFromAssetId && (
                <InfoItem
                  label={t("roomAssets.splitFrom")}
                  value={splitFromName ?? t("roomAssets.deletedAsset")}
                />
              )}
            </div>
            {asset.note && (
              <div className="mt-4">
                <InfoItem
                  label={t("common.fields.note")}
                  value={
                    <span className="whitespace-pre-line">{asset.note}</span>
                  }
                />
              </div>
            )}
          </section>

          <div className="border-t border-gray-200 pt-6 dark:border-gray-800">
            {isLoading && (
              <SkeletonInfoGrid
                count={2}
                className="grid grid-cols-2 gap-4"
                label={t("roomAssets.loadingHistory")}
              />
            )}
            {error && error.status !== HttpStatus.NotFound && (
              <p className="text-error-500 text-sm">
                {localizeApiError(error).message}
              </p>
            )}
            {latest && (
              <CurrentConditionEditor
                key={`${latest.id}-${latest.updatedAt ?? ""}`}
                roomId={asset.roomId}
                history={latest}
                onViewPhotos={(images, index) => setViewer({ images, index })}
              />
            )}
            <div className="mt-5">
              <Button
                type="button"
                size="sm"
                className="w-full"
                startIcon={<ClipboardPlus className="h-4 w-4" aria-hidden />}
                onClick={() => setIsRecording(true)}
              >
                {t("roomAssets.record.title")}
              </Button>
            </div>
          </div>

          {histories && histories.length > 0 && (
            <section className="border-t border-gray-200 pt-6 dark:border-gray-800">
              <h5 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
                {t("roomAssets.history")}
              </h5>
              <ConditionHistoryTimeline
                histories={histories}
                onViewPhotos={(images, index) => setViewer({ images, index })}
              />
            </section>
          )}
        </div>
      </Drawer>

      {isEditing && (
        <EditRoomAssetModal
          asset={asset}
          isOpen
          onClose={() => setIsEditing(false)}
        />
      )}

      {isRecording && (
        <RecordConditionModal
          asset={asset}
          onClose={() => setIsRecording(false)}
        />
      )}

      {viewer && (
        <ImageViewer
          title={asset.name}
          images={viewer.images}
          initialIndex={viewer.index}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  );
};
