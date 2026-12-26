"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useLocalizeApiError } from "@/i18n/useLocalizeApiError";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal";
import { HttpStatus } from "@/enums/httpStatus";
import { useObjectUrls } from "@/hooks/useObjectUrls";
import { MeterReadingConfidence } from "@/features/utility-readings/constants";
import {
  FRAME_WIDTH,
  INITIAL_METER_VIEW,
  MAX_FRAME_RATIO,
  MAX_ZOOM,
  MIN_FRAME_RATIO,
  type MeterView,
  type PhotoSize,
  VIEW_HEIGHT,
  getMinZoom,
  getPhotoBox,
  panView,
  toPixelFrame,
} from "@/features/utility-readings/meterFrame";
import {
  type MeterPhoto,
  readMeterPhoto,
  toMeterPhoto,
} from "@/features/utility-readings/meterPhoto";
import { useRecognizeMeterReading } from "@/features/utility-readings/mutations";
import type {
  MeterReadingSuggestion,
  UtilityReadingRoomMeter,
} from "@/features/utility-readings/types";
import { useMeterCamera } from "@/features/utility-readings/useMeterCamera";
import {
  formatMeterValue,
  parseMeterValue,
} from "@/features/utility-readings/utils";

interface MeterPhotoModalProps {
  roomId: string;
  meter: UtilityReadingRoomMeter;
  onApply: (value: string) => void;
  onClose: () => void;
}

const TITLE_ID = "meterPhotoTitle";
const NO_FILES: File[] = [];

const KEYBOARD_PAN_STEP = 0.02;
const ARROW_DIRECTIONS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const toPercent = (value: number) => `${value * 100}%`;

function getPhotoStyle(size: PhotoSize | null, view: MeterView) {
  if (!size) return { visibility: "hidden" as const };
  const box = getPhotoBox(size, view);
  return {
    left: toPercent(box.left),
    top: toPercent(box.top / VIEW_HEIGHT),
    width: toPercent(box.width),
    height: toPercent(box.height / VIEW_HEIGHT),
  };
}

const RangeField: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, disabled, onChange }) => (
  <label className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
    <span className="w-32 shrink-0">{label}</span>
    <input
      type="range"
      min={min}
      max={max}
      step="any"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(Number(event.target.value))}
      className="accent-brand-500 h-8 min-w-0 flex-1"
    />
  </label>
);

export const MeterPhotoModal: React.FC<MeterPhotoModalProps> = ({
  roomId,
  meter,
  onApply,
  onClose,
}) => {
  const t = useTranslations("utilityReadings.photo");
  const localizeApiError = useLocalizeApiError();
  const videoRef = useRef<HTMLVideoElement>(null);
  const camera = useMeterCamera(videoRef);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [view, setView] = useState(INITIAL_METER_VIEW);
  const [photo, setPhoto] = useState<MeterPhoto | null>(null);
  const [photoFiles, setPhotoFiles] = useState(NO_FILES);
  const [photoUrl] = useObjectUrls(photoFiles);
  const [suggestion, setSuggestion] = useState<MeterReadingSuggestion | null>(
    null,
  );
  const [isViewChanged, setIsViewChanged] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognizeMutation = useRecognizeMeterReading(roomId);
  const [isPreparing, setIsPreparing] = useState(false);
  const isPending = recognizeMutation.isPending;
  const isBusy = isPreparing || isPending;

  const size = photo?.size ?? camera.size;
  const parsedValue = parseMeterValue(value);
  const canApply =
    parsedValue !== undefined && !Number.isNaN(parsedValue) && !isBusy;

  const changeView = (next: MeterView) => {
    setView(next);
    setIsViewChanged(true);
  };

  const showPhoto = (next: MeterPhoto | null) => {
    setPhoto(next);
    setPhotoFiles(next ? [next.file] : NO_FILES);
    setSuggestion(null);
    setValue("");
    setError(null);
  };

  const read = (target: MeterPhoto) => {
    setError(null);
    recognizeMutation.mutate(
      {
        serviceId: meter.serviceId,
        photo: target.file,
        frame: toPixelFrame(target.size, view),
      },
      {
        onSuccess: (result) => {
          setSuggestion(result);
          setIsViewChanged(false);
          setValue(result.suggestedValue?.toString() ?? "");
        },
        onError: (readError) =>
          setError(
            readError.status === HttpStatus.TooManyRequests
              ? t("tooMany")
              : localizeApiError(readError).message,
          ),
      },
    );
  };

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || !camera.size) return;
    setIsPreparing(true);
    try {
      const captured = await toMeterPhoto(video, camera.size);
      if (!videoRef.current) return;
      showPhoto(captured);
      read(captured);
    } catch {
      setError(t("invalidFile"));
    } finally {
      setIsPreparing(false);
    }
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    camera.resume();
    if (!file) return;
    setIsPreparing(true);
    try {
      showPhoto(await readMeterPhoto(file));
      setView({ ...INITIAL_METER_VIEW, frameRatio: view.frameRatio });
    } catch {
      setError(t("invalidFile"));
    } finally {
      setIsPreparing(false);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!photo || isBusy) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!photo || isBusy || !dragRef.current) return;
    const viewWidth = event.currentTarget.clientWidth;
    changeView(
      panView(
        photo.size,
        view,
        (event.clientX - dragRef.current.x) / viewWidth,
        (event.clientY - dragRef.current.y) / viewWidth,
      ),
    );
    dragRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerEnd = () => {
    dragRef.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const direction = ARROW_DIRECTIONS[event.key];
    if (!photo || isBusy || !direction) return;
    event.preventDefault();
    const [x, y] = direction;
    changeView(
      panView(photo.size, view, x * KEYBOARD_PAN_STEP, y * KEYBOARD_PAN_STEP),
    );
  };

  const getResultMessage = ({
    issue,
    confidence,
    previousValue,
  }: MeterReadingSuggestion) => {
    if (issue) {
      return t(`issue.${issue}`, { previous: formatMeterValue(previousValue) });
    }
    return confidence === MeterReadingConfidence.High
      ? t("check")
      : t("lowConfidence");
  };

  const isSure = suggestion?.confidence === MeterReadingConfidence.High;
  const photoStyle = getPhotoStyle(size, view);

  return (
    <Modal
      isOpen
      onClose={onClose}
      className="m-4 max-w-[440px]"
      closeOnBackdropClick={false}
      labelledBy={TITLE_ID}
    >
      <div className="no-scrollbar max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 dark:bg-gray-900">
        <h4
          id={TITLE_ID}
          className="pr-12 text-lg font-semibold text-gray-800 dark:text-white/90"
        >
          {t("title", { service: meter.serviceName })}
        </h4>
        <p className="mt-1 mb-4 text-sm text-gray-500 dark:text-gray-400">
          {t("hint")}
        </p>

        <div
          role="group"
          aria-label={t("position")}
          tabIndex={photo ? 0 : -1}
          className={`focus-visible:ring-brand-500 relative mx-auto aspect-square w-full max-w-[min(100%,48vh)] overflow-hidden rounded-xl bg-gray-900 select-none focus-visible:ring-3 focus-visible:outline-hidden ${photo ? "cursor-move touch-none" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className="absolute max-w-none"
            style={photo ? { visibility: "hidden" } : photoStyle}
          />
          {photo && photoUrl && (
            <div className="absolute" style={photoStyle}>
              <Image src={photoUrl} alt="" fill unoptimized draggable={false} />
            </div>
          )}
          {size ? (
            <div
              className="border-brand-400 pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-sm border-2 shadow-[0_0_0_999px_rgba(0,0,0,0.45)]"
              style={{
                width: toPercent(FRAME_WIDTH),
                aspectRatio: view.frameRatio,
              }}
            />
          ) : (
            <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white">
              {camera.isUnavailable
                ? t("cameraUnavailable")
                : t("cameraStarting")}
            </p>
          )}
        </div>

        {size && (
          <div className="mt-3">
            <RangeField
              label={t("zoom")}
              value={view.zoom}
              min={getMinZoom(size)}
              max={MAX_ZOOM}
              disabled={isBusy}
              onChange={(zoom) => changeView({ ...view, zoom })}
            />
            <RangeField
              label={t("frameWidth")}
              value={view.frameRatio}
              min={MIN_FRAME_RATIO}
              max={MAX_FRAME_RATIO}
              disabled={isBusy}
              onChange={(frameRatio) => changeView({ ...view, frameRatio })}
            />
          </div>
        )}

        <div aria-live="polite" className="mt-3 text-sm">
          {error && <p className="text-error-500">{error}</p>}
          {!error && photo && !suggestion && !isPending && (
            <p className="text-gray-500 dark:text-gray-400">
              {t("adjustHint")}
            </p>
          )}
          {!error && suggestion && (
            <p
              className={
                isSure
                  ? "text-gray-500 dark:text-gray-400"
                  : "text-warning-700 dark:text-orange-400"
              }
            >
              {getResultMessage(suggestion)}
            </p>
          )}
          {suggestion && isViewChanged && (
            <p className="text-warning-700 mt-1 dark:text-orange-400">
              {t("earlierFrame")}
            </p>
          )}
        </div>

        {suggestion && (
          <label className="mt-3 block text-sm font-medium text-gray-700 dark:text-gray-400">
            {t("value")}
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={value}
              disabled={isBusy}
              onChange={(event) => setValue(event.target.value)}
              className={`focus:ring-brand-500/10 mt-1.5 h-12 w-full rounded-lg border bg-white px-3 text-xl tracking-widest text-gray-800 tabular-nums focus:ring-3 focus:outline-hidden dark:bg-gray-900 dark:text-white/90 ${
                isSure
                  ? "border-gray-300 dark:border-gray-700"
                  : "border-warning-500"
              }`}
            />
          </label>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFile}
        />
        <div className="mt-4 flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
          >
            {t("choose")}
          </Button>
          {photo && !camera.isUnavailable && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => {
                camera.resume();
                showPhoto(null);
                setView({ ...INITIAL_METER_VIEW, frameRatio: view.frameRatio });
              }}
            >
              {t("retake")}
            </Button>
          )}
          {!photo && camera.size && (
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={handleCapture}
            >
              {t("capture")}
            </Button>
          )}
          {photo && (!suggestion || isViewChanged) && (
            <Button
              type="button"
              size="sm"
              variant={suggestion ? "outline" : "primary"}
              disabled={isBusy}
              onClick={() => read(photo)}
            >
              {isPending ? t("reading") : t("read")}
            </Button>
          )}
          {suggestion && (
            <Button
              type="button"
              size="sm"
              disabled={!canApply}
              onClick={() => {
                onApply(value.trim());
                onClose();
              }}
            >
              {t("use")}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
