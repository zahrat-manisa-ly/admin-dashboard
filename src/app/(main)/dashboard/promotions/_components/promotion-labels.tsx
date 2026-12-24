"use client";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/language-provider";
import type {
  PromotionCombination,
  PromotionKind,
  PromotionStatus,
  PromotionValueType,
  PromotionWrite,
} from "@/lib/api/types/promotions";

//--------labels----//
export const kindLabels: Record<PromotionKind, string> = {
  discount: "promotions.kindDiscount",
  coupon: "promotions.kindCoupon",
};

export const statusLabels: Record<PromotionStatus, string> = {
  draft: "promotions.statusDraft",
  active: "promotions.statusActive",
  disabled: "promotions.statusDisabled",
};

export const valueTypeLabels: Record<PromotionValueType, string> = {
  fixed: "promotions.valueFixed",
  percentage: "promotions.valuePercentage",
};

export const combinationLabels: Record<PromotionCombination, string> = {
  exclusive: "promotions.combinationExclusive",
  combinable: "promotions.combinationCombinable",
};
//-------end-labels----//

//--------status-badge----//
const statusVariants = { draft: "secondary", active: "default", disabled: "outline" } as const satisfies Record<
  PromotionStatus,
  string
>;

export function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  const { t } = useI18n();
  return <Badge variant={statusVariants[status]}>{t(statusLabels[status])}</Badge>;
}
//-------end-status-badge----//

//--------value-format----//
export function usePromotionFormat() {
  const { t, formatNumber } = useI18n();

  /** 1000 minor units are one dinar. */
  const formatMinor = (minor: number) => t("promotions.amount", { value: formatNumber(minor / 1000) });
  const formatValue = (promotion: Pick<PromotionWrite, "value" | "value_type">) =>
    promotion.value_type === "fixed"
      ? formatMinor(promotion.value)
      : t("promotions.percentageValue", { value: formatNumber(promotion.value) });

  return { formatMinor, formatValue };
}
//-------end-value-format----//
