export type PhotoSize = { width: number; height: number };

export type PixelFrame = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * How the photo sits behind the frame. The frame never moves: it stays in the
 * middle of the view, and `centerX` / `centerY` (0–1 of the photo) are the
 * point of the photo under it. At zoom 1 the photo just covers the view.
 */
export type MeterView = {
  zoom: number;
  centerX: number;
  centerY: number;
  frameRatio: number;
};

export const MAX_ZOOM = 8;
export const MIN_FRAME_RATIO = 2.5;
export const MAX_FRAME_RATIO = 9;

export const INITIAL_METER_VIEW: MeterView = {
  zoom: 1,
  centerX: 0.5,
  centerY: 0.5,
  frameRatio: 5,
};

// All lengths below are in view widths, so nothing has to be measured on screen
export const VIEW_HEIGHT = 1;
export const FRAME_WIDTH = 0.86;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const getScale = (photo: PhotoSize, zoom: number) =>
  Math.max(1 / photo.width, VIEW_HEIGHT / photo.height) * zoom;

/** The zoom at which the whole width of the photo fits in the frame. */
export const getMinZoom = (photo: PhotoSize) =>
  FRAME_WIDTH / (photo.width * getScale(photo, 1));

export function getPhotoBox(photo: PhotoSize, view: MeterView) {
  const scale = getScale(photo, view.zoom);
  const width = photo.width * scale;
  const height = photo.height * scale;
  return {
    left: 0.5 - view.centerX * width,
    top: VIEW_HEIGHT / 2 - view.centerY * height,
    width,
    height,
  };
}

export function panView(
  photo: PhotoSize,
  view: MeterView,
  deltaX: number,
  deltaY: number,
): MeterView {
  const { width, height } = getPhotoBox(photo, view);
  return {
    ...view,
    centerX: clamp(view.centerX - deltaX / width, 0, 1),
    centerY: clamp(view.centerY - deltaY / height, 0, 1),
  };
}

export function toPixelFrame(photo: PhotoSize, view: MeterView): PixelFrame {
  const scale = getScale(photo, view.zoom);
  const width = FRAME_WIDTH / scale;
  const height = width / view.frameRatio;
  const centerX = view.centerX * photo.width;
  const centerY = view.centerY * photo.height;

  const left = clamp(Math.round(centerX - width / 2), 0, photo.width - 1);
  const top = clamp(Math.round(centerY - height / 2), 0, photo.height - 1);
  const right = clamp(
    Math.round(centerX + width / 2),
    left + 1,
    Math.max(photo.width, left + 1),
  );
  const bottom = clamp(
    Math.round(centerY + height / 2),
    top + 1,
    Math.max(photo.height, top + 1),
  );
  return { x: left, y: top, width: right - left, height: bottom - top };
}
