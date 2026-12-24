"use client";

import type { ReactNode } from "react";

import { CopyValueButton } from "@/app/(main)/dashboard/wallets/_components/copy-value-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/i18n/language-provider";
import type { PromotionDetail } from "@/lib/api/types/promotions";

import { useGroupName } from "./audience-pickers";
import { canDependOnCustomer } from "./promotion-form";
import { combinationLabels, usePromotionFormat, valueTypeLabels } from "./promotion-labels";

//--------detail-parts----//
function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-muted-foreground text-sm">{label}</dt>
      <dd className="min-w-0 break-words text-end font-medium text-sm">{children}</dd>
    </div>
  );
}

function TargetList({ title, values }: { title: string; values: Array<{ id: string; label: string }> }) {
  const { t, formatNumber } = useI18n();

  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="flex items-center gap-2 font-medium text-sm">
        {title}
        {values.length > 0 ? <Badge variant="secondary">{formatNumber(values.length)}</Badge> : null}
      </h3>
      {values.length > 0 ? (
        <ul className="flex max-h-64 flex-wrap gap-1.5 overflow-y-auto">
          {values.map((value) => (
            <li key={value.id} className="min-w-0 max-w-full">
              <Badge variant="outline" className="max-w-full">
                <span className="truncate">
                  <bdi>{value.label}</bdi>
                </span>
              </Badge>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-sm">{t("promotions.notSet")}</p>
      )}
    </section>
  );
}
//-------end-detail-parts----//

//--------promotion-details----//
export function PromotionDetails({ promotion }: { promotion: PromotionDetail }) {
  const { t, formatNumber, formatDateTime } = useI18n();
  const { formatMinor, formatValue } = usePromotionFormat();
  const groupName = useGroupName(promotion.group_ids);
  const limit = (value: number | null) => (value === null ? t("promotions.noLimit") : formatNumber(value));
  const date = (value: string | null) => (value ? formatDateTime(value) : t("promotions.notSet"));
  const { usage, total_limit: totalLimit } = promotion;
  const hasAudience = canDependOnCustomer(promotion.kind);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-3">
      {/* //--------overview----// */}
      <Card className="lg:col-span-2">
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground text-sm">{t(valueTypeLabels[promotion.value_type])}</span>
              <span className="font-semibold text-3xl tracking-tight">{formatValue(promotion)}</span>
            </div>
            {promotion.code ? (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-muted-foreground text-sm">{t("promotions.code")}</span>
                <span className="flex min-w-0 items-center gap-1">
                  <span dir="ltr" className="break-all font-medium font-mono text-lg">
                    {promotion.code}
                  </span>
                  <CopyValueButton value={promotion.code} />
                </span>
              </div>
            ) : null}
          </div>

          {/* //--------usage----// */}
          <section className="flex flex-col gap-3">
            <h2 className="font-medium text-sm">{t("promotions.usage")}</h2>
            {totalLimit !== null ? (
              <div className="flex flex-col gap-2">
                <Progress
                  className="rtl:rotate-180"
                  value={Math.min(100, (usage.consumed / totalLimit) * 100)}
                  aria-label={t("promotions.usage")}
                />
                <p className="text-muted-foreground text-xs">
                  {t("promotions.usedOfLimit", {
                    used: formatNumber(usage.consumed),
                    limit: formatNumber(totalLimit),
                  })}
                </p>
              </div>
            ) : null}
            <dl className="grid grid-cols-3 gap-3">
              {[
                { label: t("promotions.usageConsumed"), value: usage.consumed },
                { label: t("promotions.usageReserved"), value: usage.reserved },
                { label: t("promotions.usageReleased"), value: usage.released },
              ].map((item) => (
                <div key={item.label} className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
                  <dt className="text-muted-foreground text-xs">{item.label}</dt>
                  <dd className="font-semibold text-lg tabular-nums">{formatNumber(item.value)}</dd>
                </div>
              ))}
            </dl>
          </section>
          {/* //-------end-usage----// */}
        </CardContent>
      </Card>
      {/* //-------end-overview----// */}

      <div className="flex flex-col gap-5 lg:row-span-2">
        {/* //--------schedule----// */}
        <Card>
          <CardHeader>
            <CardTitle>{t("promotions.sectionSchedule")}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y">
              <DetailRow label={t("promotions.startsAt")}>{date(promotion.starts_at)}</DetailRow>
              <DetailRow label={t("promotions.endsAt")}>{date(promotion.ends_at)}</DetailRow>
            </dl>
          </CardContent>
        </Card>
        {/* //-------end-schedule----// */}

        {/* //--------conditions----// */}
        <Card>
          <CardHeader>
            <CardTitle>{t("promotions.sectionConditions")}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y">
              <DetailRow label={t("promotions.minimum")}>
                {promotion.minimum_minor > 0 ? formatMinor(promotion.minimum_minor) : t("promotions.noLimit")}
              </DetailRow>
              <DetailRow label={t("promotions.maximumDiscount")}>
                {promotion.maximum_discount_minor === null
                  ? t("promotions.noLimit")
                  : formatMinor(promotion.maximum_discount_minor)}
              </DetailRow>
              <DetailRow label={t("promotions.totalLimit")}>{limit(totalLimit)}</DetailRow>
              {hasAudience ? (
                <DetailRow label={t("promotions.perCustomerLimit")}>{limit(promotion.per_customer_limit)}</DetailRow>
              ) : null}
              <DetailRow label={t("promotions.combination")}>{t(combinationLabels[promotion.combination])}</DetailRow>
            </dl>
          </CardContent>
        </Card>
        {/* //-------end-conditions----// */}
      </div>

      {/* //--------audience----// */}
      {hasAudience || promotion.offer_refs.length > 0 ? (
        <Card className="lg:col-span-2 lg:col-start-1 lg:row-start-2">
          <CardHeader>
            <CardTitle>{t("promotions.sectionAudience")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {hasAudience ? (
              <>
                <TargetList
                  title={t("promotions.groups")}
                  values={promotion.group_ids.map((id) => ({ id, label: groupName(id) }))}
                />
                <TargetList
                  title={t("promotions.customers")}
                  values={promotion.customer_ids.map((id) => ({ id, label: id }))}
                />
              </>
            ) : null}
            {promotion.offer_refs.length > 0 ? (
              <TargetList
                title={t("promotions.offerRefs")}
                values={promotion.offer_refs.map((id) => ({ id, label: id }))}
              />
            ) : null}
          </CardContent>
        </Card>
      ) : null}
      {/* //-------end-audience----// */}
    </div>
  );
}
//-------end-promotion-details----//
