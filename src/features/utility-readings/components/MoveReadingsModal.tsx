"use client";

import React, { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { HttpStatus } from "@/enums/httpStatus";
import { useRecordRoomUtilityReadings } from "@/features/utility-readings/mutations";
import { useUtilityReadingRoomMeters } from "@/features/utility-readings/queries";
import {
  isDraftFilled,
  useReadingDrafts,
} from "@/features/utility-readings/useReadingDrafts";
import {
  type CellErrors,
  type MeterCell,
  type MoveReadingType,
  buildMoveMeterCells,
  buildRoomItems,
  getMoveReadOnMin,
  hasCellErrors,
  mapItemErrors,
  toMoveReadingsPayload,
  validateCell,
  validateMoveReadOn,
} from "@/features/utility-readings/utils";
import { getUtcToday } from "@/utils/date";
import { MeterPhotoModal } from "./MeterPhotoModal";
import { MeterReadingCell } from "./MeterReadingCell";

export interface MoveReadingsModalProps {
  type: MoveReadingType;
  roomId: string;
  lease: { id: string; leaseCode: string };
  defaultReadOn?: string;
  onClose: () => void;
}

const TITLE_ID = "moveReadingsTitle";

type SaveError = { title: string; messages: string[] };

export const MoveReadingsModal: React.FC<MoveReadingsModalProps> = ({
  type,
  roomId,
  lease,
  defaultReadOn,
  onClose,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const {
    data: room,
    isLoading,
    error: loadError,
  } = useUtilityReadingRoomMeters(roomId);
  const cells = useMemo(() => (room ? buildMoveMeterCells(room) : []), [room]);
  const [readOn, setReadOn] = useState(defaultReadOn ?? "");
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [scanning, setScanning] = useState<MeterCell | null>(null);
  const {
    drafts,
    errors,
    changeCell,
    setCellErrors,
    mergeErrors,
    replaceErrors,
  } = useReadingDrafts();
  const recordMutation = useRecordRoomUtilityReadings();
  const isPending = recordMutation.isPending;

  const today = getUtcToday();
  const minReadOn = getMoveReadOnMin(
    cells
      .filter((cell) => isDraftFilled(drafts[cell.key]))
      .map((cell) => cell.meter),
  );
  const readOnError = validateMoveReadOn(
    readOn,
    minReadOn,
    today,
    t,
    formatDate,
  );
  const { items, cellKeys } = buildRoomItems(cells, drafts);
  const hasUnsavedDrafts = cells.some((cell) =>
    isDraftFilled(drafts[cell.key]),
  );
  const canSave = items.length > 0 && !readOnError && !isPending;

  const handleClose = () => {
    if (isPending) return;
    if (hasUnsavedDrafts && !window.confirm(t("utilityReadings.discardClose")))
      return;
    onClose();
  };

  const handleBlur = (key: string) => {
    const cell = cells.find((c) => c.key === key);
    if (!cell) return;
    setCellErrors(
      key,
      validateCell(cell.meter, drafts[key], readOn, t, formatDate),
    );
  };

  const handleSave = () => {
    if (!canSave) return;
    setSaveError(null);

    const clientErrors: Record<string, CellErrors> = {};
    for (const cell of cells) {
      const cellErrors = validateCell(
        cell.meter,
        drafts[cell.key],
        readOn,
        t,
        formatDate,
      );
      if (hasCellErrors(cellErrors)) clientErrors[cell.key] = cellErrors;
    }
    replaceErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    recordMutation.mutate(
      {
        roomId,
        payload: toMoveReadingsPayload(type, {
          leaseId: lease.id,
          readOn,
          items,
        }),
      },
      {
        onSuccess: () => {
          toast.success(t(`utilityReadings.moveRecorded.${type}`));
          onClose();
        },
        onError: (error) => {
          if (error.status === HttpStatus.BadRequest && error.errors) {
            const { cellErrors, generalErrors } = mapItemErrors(
              error.errors,
              cellKeys,
            );
            mergeErrors(cellErrors);
            setSaveError(
              generalErrors.length > 0
                ? {
                    title: t("utilityReadings.nothingSaved"),
                    messages: generalErrors,
                  }
                : null,
            );
            return;
          }
          setSaveError({
            title:
              error.status === null
                ? t("utilityReadings.saveUnconfirmed")
                : error.status === HttpStatus.Conflict
                  ? t("utilityReadings.metersChanged")
                  : t("utilityReadings.nothingSaved"),
            messages: [localizeApiError(error).message],
          });
        },
      },
    );
  };

  const renderMeters = () => {
    if (loadError) {
      return (
        <p className="text-error-500 text-sm">
          {localizeApiError(loadError).message}
        </p>
      );
    }
    if (isLoading || !room) {
      return (
        <SkeletonRegion className="flex flex-col gap-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-xl" />
          ))}
        </SkeletonRegion>
      );
    }
    if (cells.length === 0) {
      return (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {t("utilityReadings.noMetersInRoom")}
        </p>
      );
    }
    return cells.map((cell) => (
      <MeterReadingCell
        key={cell.key}
        cell={cell}
        draft={drafts[cell.key]}
        errors={errors[cell.key]}
        disabled={isPending}
        showAmount={false}
        onChange={(field, value) => changeCell(cell.key, field, value)}
        onBlur={() => handleBlur(cell.key)}
        onScan={() => setScanning(cell)}
      />
    ));
  };

  return (
    <>
      <Modal
        isOpen
        onClose={handleClose}
        className="m-4 max-w-[720px]"
        closeOnBackdropClick={false}
        labelledBy={TITLE_ID}
      >
        <div className="no-scrollbar relative flex max-h-[90vh] w-full max-w-[720px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
          <div className="mb-5 pr-12">
            <h4
              id={TITLE_ID}
              className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90"
            >
              {t(`utilityReadings.moveTitle.${type}`)}
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {room
                ? `${t("common.roomNumber", { number: room.roomNumber })} · ${lease.leaseCode}`
                : lease.leaseCode}
            </p>
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              {t(`utilityReadings.moveHint.${type}`)}
            </p>
          </div>

          <div
            data-readings-form
            className="custom-scrollbar -mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1"
          >
            <div className="sm:max-w-60">
              <DatePicker
                id="moveReadOn"
                label={t("utilityReadings.readOn")}
                placeholder={t("utilityReadings.today")}
                clearable
                disabled={isPending}
                value={readOn}
                minDate={minReadOn}
                maxDate={today}
                error={!!readOnError}
                hint={
                  readOnError ?? t(`utilityReadings.moveReadOnHint.${type}`)
                }
                onChange={(_, dateStr) => setReadOn(dateStr)}
              />
            </div>

            {saveError && (
              <Alert
                variant="error"
                title={saveError.title}
                message={saveError.messages.join(" ")}
              />
            )}

            {renderMeters()}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={handleClose}
            >
              {t("common.actions.close")}
            </Button>
            <Button type="button" disabled={!canSave} onClick={handleSave}>
              {isPending
                ? t("common.actions.saving")
                : t("common.actions.save")}
            </Button>
          </div>
        </div>
      </Modal>

      {scanning && (
        <MeterPhotoModal
          roomId={roomId}
          meter={scanning.meter}
          onApply={(value) => changeCell(scanning.key, "currentValue", value)}
          onClose={() => setScanning(null)}
        />
      )}
    </>
  );
};
