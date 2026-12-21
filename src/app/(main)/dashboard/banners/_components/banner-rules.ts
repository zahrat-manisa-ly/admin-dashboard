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
