//--------priority-rules----//
// Matches the API: a whole number from 1 to the 32-bit integer limit.
const maxPriority = 2_147_483_647;

export function parsePriority(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const priority = Number(trimmed);
  return Number.isSafeInteger(priority) && priority >= 1 && priority <= maxPriority ? priority : null;
}
//-------end-priority-rules----//

//--------file-rules----//
// The API documents no limits; these keep uploads to reasonable web images until the backend confirms its rules.
export const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const maxImageBytes = 5 * 1024 * 1024;

export function isAcceptedImage(file: File) {
  return (acceptedImageTypes as readonly string[]).includes(file.type);
}
//-------end-file-rules----//

//--------aspect-rules----//
// Banners render in a 16:9 frame. Allow 1% drift so common sizes such as 1366×768 still pass.
const requiredRatio = 16 / 9;
const ratioTolerance = 0.01;

export interface ImageSize {
  width: number;
  height: number;
}

/** Reads the decoded width and height of an image file, or null when the browser cannot decode it. */
export async function readImageSize(file: File): Promise<ImageSize | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size.width > 0 && size.height > 0 ? size : null;
  } catch {
    return null;
  }
}

export function isBannerRatio({ width, height }: ImageSize) {
  return Math.abs(width / height / requiredRatio - 1) <= ratioTolerance;
}
//-------end-aspect-rules----//
