"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import DatePicker from "@/components/form/DatePicker";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { HttpStatus } from "@/enums/httpStatus";
import {
  UTILITY_READING_TYPE_LABELS,
  UtilityReadingType,
} from "@/features/utility-readings/constants";
import { useRecordRoomUtilityReadings } from "@/features/utility-readings/mutations";
import { useUtilityReadingRoomMeters } from "@/features/utility-readings/queries";
import {
  isDraftFilled,
  useReadingDrafts,
} from "@/features/utility-readings/useReadingDrafts";
import {
  type CellErrors,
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
import { MeterReadingCell } from "./MeterReadingCell";

export interface MoveReadingsModalProps {
  type: MoveReadingType;
  roomId: string;
  lease: { id: string; leaseCode: string };
  defaultReadOn?: string;
  onClose: () => void;
}

const TITLE_ID = "moveReadingsTitle";

const DISCARD_CONFIRM_MESSAGE =
  "You have unsaved readings. Discard them and close?";

type SaveError = { title: string; messages: string[] };

export const MoveReadingsModal: React.FC<MoveReadingsModalProps> = ({
  type,
  roomId,
  lease,
  defaultReadOn,
  onClose,
}) => {
  const {
    data: room,
    isLoading,
    error: loadError,
  } = useUtilityReadingRoomMeters(roomId);
  const cells = useMemo(() => (room ? buildMoveMeterCells(room) : []), [room]);
  const [readOn, setReadOn] = useState(defaultReadOn ?? "");
  const [saveError, setSaveError] = useState<SaveError | null>(null);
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

  const label = UTILITY_READING_TYPE_LABELS[type];
  const today = getUtcToday();
  const minReadOn = getMoveReadOnMin(
    cells
      .filter((cell) => isDraftFilled(drafts[cell.key]))
      .map((cell) => cell.meter),
  );
  const readOnError = validateMoveReadOn(readOn, minReadOn, today);
  const { items, cellKeys } = buildRoomItems(cells, drafts);
  const hasUnsavedDrafts = cells.some((cell) =>
    isDraftFilled(drafts[cell.key]),
  );
  const canSave = items.length > 0 && !readOnError && !isPending;

  const handleClose = () => {
    if (isPending) return;
    if (hasUnsavedDrafts && !window.confirm(DISCARD_CONFIRM_MESSAGE)) return;
    onClose();
  };

  const handleBlur = (key: string) => {
    const cell = cells.find((c) => c.key === key);
    if (!cell) return;
    setCellErrors(key, validateCell(cell.meter, drafts[key], readOn));
  };

  const handleSave = () => {
    if (!canSave) return;
    setSaveError(null);

    const clientErrors: Record<string, CellErrors> = {};
    for (const cell of cells) {
      const cellErrors = validateCell(cell.meter, drafts[cell.key], readOn);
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
          toast.success(`${label} readings recorded`);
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
                ? { title: "Nothing was saved", messages: generalErrors }
                : null,
            );
            return;
          }
          setSaveError({
            title:
              error.status === null
                ? "Couldn't confirm the save. The meters were reloaded: check the latest readings before saving again"
                : error.status === HttpStatus.Conflict
                  ? "The meters changed while you were typing. They were reloaded"
                  : "Nothing was saved",
            messages: [error.message],
          });
        },
      },
    );
  };

  const renderMeters = () => {
    if (loadError) {
      return <p className="text-error-500 text-sm">{loadError.message}</p>;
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
          This room has no meters to record.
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
      />
    ));
  };

  return (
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
            {label} readings
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {room ? `Room ${room.roomNumber} · ` : ""}
            {lease.leaseCode}
          </p>
          <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
            {type === UtilityReadingType.MoveOut
              ? "Usage up to this reading is billed on the lease's final invoice."
              : "Usage before this reading isn't billed to the new lease."}{" "}
            Fill in the meters you read; the others can stay empty.
          </p>
        </div>

        <div
          data-readings-form
          className="custom-scrollbar -mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1"
        >
          <div className="sm:max-w-60">
            <DatePicker
              id="moveReadOn"
              label="Read on"
              placeholder="Today"
              clearable
              disabled={isPending}
              value={readOn}
              minDate={minReadOn}
              maxDate={today}
              error={!!readOnError}
              hint={
                readOnError ??
                (type === UtilityReadingType.MoveOut
                  ? "The day the tenants moved out"
                  : "The day the tenants moved in")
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
            Close
          </Button>
          <Button type="button" disabled={!canSave} onClick={handleSave}>
            {isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
