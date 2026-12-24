"use client";

import Link from "next/link";

import { EyeIcon, PencilIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { Promotion } from "@/lib/api/types/promotions";

import { kindLabels, PromotionStatusBadge, usePromotionFormat } from "./promotion-labels";

//--------promotion-row----//
export function PromotionRow({ promotion, onEdit }: { promotion: Promotion; onEdit: () => void }) {
  const { t, formatDateTime } = useI18n();
  const { formatValue } = usePromotionFormat();
  const detailsHref = `/dashboard/promotions/${encodeURIComponent(promotion.id)}`;

  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="min-w-0 break-words font-medium text-sm">
            <Link href={detailsHref} className="rounded-sm underline-offset-4 hover:underline">
              <bdi>{promotion.name}</bdi>
            </Link>
          </h2>
          <PromotionStatusBadge status={promotion.status} />
          <Badge variant="outline">{t(kindLabels[promotion.kind])}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground text-xs">
          <span className="font-medium text-foreground">{formatValue(promotion)}</span>
          {promotion.code ? (
            <span dir="ltr" className="break-all font-mono">
              {promotion.code}
            </span>
          ) : null}
          {promotion.starts_at ? (
            <span>{t("promotions.from", { date: formatDateTime(promotion.starts_at) })}</span>
          ) : null}
          {promotion.ends_at ? <span>{t("promotions.until", { date: formatDateTime(promotion.ends_at) })}</span> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={detailsHref} aria-label={t("promotions.viewLabel", { name: promotion.name })}>
            <EyeIcon data-icon="inline-start" />
            {t("promotions.view")}
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-label={t("promotions.editLabel", { name: promotion.name })}
          onClick={onEdit}
        >
          <PencilIcon data-icon="inline-start" />
          {t("promotions.edit")}
        </Button>
      </div>
    </article>
  );
}
//-------end-promotion-row----//
