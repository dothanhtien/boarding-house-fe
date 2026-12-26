"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import { useFormatDate } from "@/hooks/useFormatDate";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import DatePicker from "@/components/form/DatePicker";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routeDefinition";
import { HttpStatus } from "@/enums/httpStatus";
import { UtilityReadingType } from "@/features/utility-readings/constants";
import { useRecordRoomUtilityReadings } from "@/features/utility-readings/mutations";
import { useUtilityReadingRoomMeters } from "@/features/utility-readings/queries";
import type {
  UtilityReading,
  UtilityReadingRoomLease,
} from "@/features/utility-readings/types";
import {
  isDraftFilled,
  useReadingDrafts,
} from "@/features/utility-readings/useReadingDrafts";
import {
  type CellErrors,
  type MeterCell,
  buildMeterCells,
  buildRoomItems,
  formatInvoiceMonth,
  getLatestMoveReadOn,
  getReadOnRange,
  hasCellErrors,
  isInputState,
  mapItemErrors,
  validateCell,
  validateReadOn,
} from "@/features/utility-readings/utils";
import { fromBillingMonth } from "@/utils/month";
import { getUtcToday } from "@/utils/date";
import { DeleteUtilityReadingDialog } from "./DeleteUtilityReadingDialog";
import { MeterPhotoModal } from "./MeterPhotoModal";
import { MeterReadingCell } from "./MeterReadingCell";
import { MoveReadingsModal } from "./MoveReadingsModal";
import { RoomReadingsSummary } from "./RoomReadingsSummary";

interface RoomReadingsModalProps {
  roomId: string;
  readingMonth: string;
  readOn: string;
  onReadOnChange: (readOn: string) => void;
  onClose: () => void;
}

type Banner = {
  variant: "error" | "warning";
  title: string;
  messages: string[];
};

function scrollToFirstError() {
  requestAnimationFrame(() => {
    const input = document.querySelector<HTMLInputElement>(
      '[data-readings-form] input[aria-invalid="true"]',
    );
    input?.scrollIntoView({ block: "center", behavior: "smooth" });
    input?.focus({ preventScroll: true });
  });
}

const BANNER_CLASSES: Record<Banner["variant"], string> = {
  error:
    "border-error-500 bg-error-50 text-error-700 dark:border-error-500/30 dark:bg-error-500/15 dark:text-error-400",
  warning:
    "border-warning-500 bg-warning-50 text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/15 dark:text-orange-400",
};

const ReadingsBanner: React.FC<{ banner: Banner }> = ({ banner }) => (
  <div
    role="alert"
    className={`rounded-xl border px-4 py-3 text-sm ${BANNER_CLASSES[banner.variant]}`}
  >
    <p className="font-semibold">{banner.title}</p>
    {banner.messages.length > 0 && (
      <ul className="mt-1 list-disc pl-5">
        {banner.messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    )}
  </div>
);

const MeterCellSkeleton: React.FC = () => (
  <div className="rounded-xl bg-gray-50 p-4 dark:bg-white/3">
    <Skeleton className="h-4 w-1/4" />
    <Skeleton className="mt-4 h-10 w-full" />
  </div>
);

export const RoomReadingsModal: React.FC<RoomReadingsModalProps> = ({
  roomId,
  readingMonth,
  readOn,
  onReadOnChange,
  onClose,
}) => {
  const t = useTranslations();
  const formatDate = useFormatDate();
  const localizeApiError = useLocalizeApiError();
  const {
    data: room,
    isLoading,
    error: loadError,
  } = useUtilityReadingRoomMeters(roomId, readingMonth);
  const cells = useMemo(
    () => (room ? buildMeterCells(room, readingMonth) : []),
    [room, readingMonth],
  );
  const [banner, setBanner] = useState<Banner | null>(null);
  const [deleting, setDeleting] = useState<UtilityReading | null>(null);
  const [scanning, setScanning] = useState<MeterCell | null>(null);
  const [moveOutLease, setMoveOutLease] =
    useState<UtilityReadingRoomLease | null>(null);
  const {
    drafts,
    errors,
    changeCell,
    setCellErrors,
    mergeErrors,
    replaceErrors,
  } = useReadingDrafts();
  const hasUnsavedDrafts = cells.some(
    (cell) => isInputState(cell.state) && isDraftFilled(drafts[cell.key]),
  );
  const recordMutation = useRecordRoomUtilityReadings();
  const isPending = recordMutation.isPending;
  const { items, cellKeys } = buildRoomItems(cells, drafts);
  const { invoice, usage } = formatInvoiceMonth(fromBillingMonth(readingMonth));
  const today = getUtcToday();
  const latestReadOn = getLatestMoveReadOn(cells);
  const readOnRange = getReadOnRange(readingMonth, today, latestReadOn);
  const readOnError = validateReadOn(
    readOn,
    readingMonth,
    today,
    t,
    formatDate,
    latestReadOn,
  );

  useEffect(() => {
    if (!hasUnsavedDrafts) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedDrafts]);

  const leave = (navigate: () => void) => {
    if (isPending) return;
    if (
      hasUnsavedDrafts &&
      !window.confirm(t("utilityReadings.discardContinue"))
    )
      return;
    navigate();
  };

  const handleBlur = (key: string) => {
    const cell = cells.find((c) => c.key === key);
    if (!cell || !isInputState(cell.state)) return;
    setCellErrors(
      key,
      validateCell(cell.meter, drafts[key], readOn, t, formatDate),
    );
  };

  const handleReadOnChange = (nextReadOn: string) => {
    if (isPending) return;
    onReadOnChange(nextReadOn);
    const revalidated: Record<string, CellErrors> = {};
    for (const cell of cells) {
      if (!isInputState(cell.state) || !(cell.key in errors)) continue;
      revalidated[cell.key] = validateCell(
        cell.meter,
        drafts[cell.key],
        nextReadOn,
        t,
        formatDate,
      );
    }
    mergeErrors(revalidated);
  };

  const handleSave = () => {
    if (isPending || !room) return;
    setBanner(null);

    const clientErrors: Record<string, CellErrors> = {};
    for (const cell of cells) {
      if (!isInputState(cell.state)) continue;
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
    if (Object.keys(clientErrors).length > 0) {
      scrollToFirstError();
      return;
    }
    if (items.length === 0 || readOnError) return;

    recordMutation.mutate(
      {
        roomId,
        payload: {
          type: UtilityReadingType.Periodic,
          readingMonth,
          ...(readOn && { readOn }),
          items,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            t("utilityReadings.saved", {
              number: room.roomNumber,
              count: items.length,
            }),
          );
          onClose();
        },
        onError: (saveError) => {
          if (saveError.status === HttpStatus.Conflict) {
            setBanner({
              variant: "warning",
              title: t("utilityReadings.recordedByOther"),
              messages: [t("utilityReadings.entriesKept")],
            });
            return;
          }

          if (saveError.status === HttpStatus.BadRequest && saveError.errors) {
            const { cellErrors, generalErrors } = mapItemErrors(
              saveError.errors,
              cellKeys,
            );
            mergeErrors(cellErrors);
            setBanner({
              variant: "error",
              title: t("utilityReadings.nothingSaved"),
              messages: generalErrors,
            });
            scrollToFirstError();
            return;
          }

          setBanner({
            variant: "error",
            title: t("utilityReadings.nothingSaved"),
            messages: [localizeApiError(saveError).message],
          });
        },
      },
    );
  };

  const canSave = items.length > 0 && !readOnError && !isPending;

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
            <MeterCellSkeleton key={index} />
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
        onChange={(field, value) => changeCell(cell.key, field, value)}
        onBlur={() => handleBlur(cell.key)}
        onDelete={() => setDeleting(cell.meter.reading)}
        onScan={() => setScanning(cell)}
      />
    ));
  };

  return (
    <>
      <Modal
        isOpen
        onClose={() => leave(onClose)}
        className="m-4 max-w-[720px]"
        closeOnBackdropClick={false}
      >
        <div className="no-scrollbar relative flex max-h-[90vh] w-full max-w-[720px] flex-col rounded-3xl bg-white p-6 lg:p-8 dark:bg-gray-900">
          <div className="mb-5 pr-12">
            <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
              {t("utilityReadings.title")}
            </h4>
            {room ? (
              <RoomReadingsSummary room={room} />
            ) : (
              <Skeleton className="h-6 w-1/3" />
            )}
            <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
              {t("utilityReadings.invoiceUsage", { invoice, usage })}
            </p>
          </div>

          <div
            data-readings-form
            className="custom-scrollbar -mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1"
          >
            <div className="sm:max-w-60">
              <DatePicker
                id="readingReadOn"
                label={t("utilityReadings.readOn")}
                placeholder={t("utilityReadings.today")}
                clearable
                disabled={isPending}
                value={readOn}
                minDate={readOnRange.min}
                maxDate={readOnRange.max}
                error={!!readOnError}
                hint={readOnError}
                onChange={(_, dateStr) => handleReadOnChange(dateStr)}
              />
            </div>

            {room?.pendingMoveOutLease && (
              <div
                role="alert"
                className={`rounded-xl border px-4 py-3 text-sm ${BANNER_CLASSES.warning}`}
              >
                <p className="font-semibold">
                  {t("utilityReadings.moveOutNeeded")}
                </p>
                <p className="mt-1">
                  {t("utilityReadings.moveOutMissing", {
                    code: room.pendingMoveOutLease.leaseCode,
                  })}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending}
                    onClick={() => setMoveOutLease(room.pendingMoveOutLease)}
                  >
                    {t("utilityReadings.recordMoveOut")}
                  </Button>
                  <Link
                    href={ROUTES.leaseDetail(room.pendingMoveOutLease.leaseId)}
                    className="font-medium underline"
                  >
                    {t("utilityReadings.openLease", {
                      code: room.pendingMoveOutLease.leaseCode,
                    })}
                  </Link>
                </div>
              </div>
            )}

            {banner && <ReadingsBanner banner={banner} />}

            {renderMeters()}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => leave(onClose)}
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

      {moveOutLease && (
        <MoveReadingsModal
          type={UtilityReadingType.MoveOut}
          roomId={roomId}
          lease={{
            id: moveOutLease.leaseId,
            leaseCode: moveOutLease.leaseCode,
          }}
          onClose={() => setMoveOutLease(null)}
        />
      )}

      {scanning && (
        <MeterPhotoModal
          roomId={roomId}
          meter={scanning.meter}
          onApply={(value) => changeCell(scanning.key, "currentValue", value)}
          onClose={() => setScanning(null)}
        />
      )}

      {deleting && room && (
        <DeleteUtilityReadingDialog
          roomNumber={room.roomNumber}
          reading={deleting}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
};
