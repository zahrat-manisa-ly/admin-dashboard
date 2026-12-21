import type { I18nContextValue } from "@/i18n/language-provider";

//--------format-amount----//
const minorUnitsPerDinar = 1000;
const dinarFractionDigits = 3;

export function formatDinarAmount(
  amountMinor: number | string,
  currency: string,
  formatCurrency: I18nContextValue["formatCurrency"],
) {
  const minor = Number(amountMinor);
  if (!Number.isFinite(minor)) return `${amountMinor} ${currency}`;

  const amount = minor / minorUnitsPerDinar;

  try {
    return formatCurrency(amount, { currency, maximumFractionDigits: dinarFractionDigits });
  } catch {
    return `${amount.toFixed(dinarFractionDigits)} ${currency}`;
  }
}
//-------end-format-amount----//
