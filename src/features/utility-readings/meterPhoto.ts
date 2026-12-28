import type { PhotoSize } from "./meterFrame";

export type MeterPhoto = { file: File; size: PhotoSize };

// Stays under the backend's 10 MB / 16 megapixel limits
const MAX_PHOTO_SIDE = 3000;
const PHOTO_TYPE = "image/jpeg";
const PHOTO_QUALITY = 0.9;

export async function toMeterPhoto(
  source: CanvasImageSource,
  size: PhotoSize,
): Promise<MeterPhoto> {
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(size.width, size.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size.width * scale);
  canvas.height = Math.round(size.height * scale);
  canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, PHOTO_TYPE, PHOTO_QUALITY),
  );
  if (!blob) throw new Error("The photo could not be encoded");

  return {
    file: new File([blob], "meter.jpg", { type: PHOTO_TYPE }),
    size: { width: canvas.width, height: canvas.height },
  };
}

export async function readMeterPhoto(file: File): Promise<MeterPhoto> {
  const bitmap = await createImageBitmap(file);
  try {
    return await toMeterPhoto(bitmap, bitmap);
  } finally {
    bitmap.close();
  }
}
