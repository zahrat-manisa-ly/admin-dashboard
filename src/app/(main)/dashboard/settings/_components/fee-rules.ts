import type { FeeRounding } from "@/lib/api/types/wallet-fees";

//--------fee-limits----//
/** 100 basis points are 1%, so a percentage has two decimals. */
export const percentDecimals = 2;
export const maxBasisPoints = 10_000;

/** 1000 minor units are one dinar, so an amount has three decimals. */
export const dinarDecimals = 3;
export const maxFixedMinor = 10_000_000;

export const feeRoundings: readonly FeeRounding[] = ["half_even", "half_up", "up", "down"];
//-------end-fee-limits----//

//--------scaled-numbers----//
function toLatinDigits(text: string) {
  return text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".");
}

/**
 * Turns a typed decimal into a whole number of the smallest unit, or null when it is not valid. It works on the
 * digits because multiplying a decimal can lose a unit to floating point.
 */
export function parseScaled(text: string, decimals: number, max: number): number | null {
  const match = /^(\d+)(?:\.(\d*))?$/.exec(toLatinDigits(text.trim()));
  if (!match) return null;
  const [, whole, fraction = ""] = match;
  if (fraction.length > decimals) return null;
  const value = Number(whole + fraction.padEnd(decimals, "0"));
  return value <= max ? value : null;
}

export function formatScaled(value: number, decimals: number): string {
  return String(value / 10 ** decimals);
}
//-------end-scaled-numbers----//
