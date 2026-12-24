"use client";

import type { ReactNode } from "react";

import { CopyValueButton } from "@/app/(main)/dashboard/wallets/_components/copy-value-button";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/i18n/language-provider";
import type { AdminReview } from "@/lib/api/types/reviews";

import { ReviewStars } from "./review-stars";
import { ReviewVisibilitySwitch } from "./review-visibility";

//--------detail-row----//
function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground text-sm">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1 text-end font-medium text-sm">{children}</dd>
    </div>
  );
}
//-------end-detail-row----//

export function ReviewDetails({ review }: { review: AdminReview }) {
  const { t, formatDateTime } = useI18n();
  const description = review.description?.trim();

  return (
    <div className="flex flex-col gap-5">
      {/* //--------visibility----// */}
      <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
        <ReviewStars score={review.score} />
        <Separator />
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium text-sm">{t("reviews.visibility")}</span>
            <span className="text-muted-foreground text-xs">{t("reviews.visibilityHint")}</span>
          </div>
          <ReviewVisibilitySwitch review={review} label={t("reviews.visibility")} />
        </div>
      </div>
      {/* //-------end-visibility----// */}

      {/* //--------comment----// */}
      <section className="flex flex-col gap-2">
        <h3 className="font-medium text-sm">{t("reviews.comment")}</h3>
        {description ? (
          <p dir="auto" className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {description}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm italic">{t("reviews.noDescription")}</p>
        )}
      </section>
      {/* //-------end-comment----// */}

      <Separator />

      {/* //--------facts----// */}
      <dl className="flex flex-col gap-2.5">
        <DetailRow label={t("reviews.customer")}>
          <span className="break-words">{review.user_name?.trim() || "-"}</span>
        </DetailRow>
        <DetailRow label={t("reviews.customerId")}>
          <span className="truncate font-mono text-xs" dir="ltr">
            {review.user_id}
          </span>
          <CopyValueButton value={review.user_id} />
        </DetailRow>
        <DetailRow label={t("reviews.createdAt")}>{formatDateTime(review.created_at)}</DetailRow>
        <DetailRow label={t("reviews.updatedAt")}>{formatDateTime(review.updated_at)}</DetailRow>
        <DetailRow label={t("reviews.reviewedBy")}>
          <span className="break-words">{review.reviewed_by_name?.trim() || "-"}</span>
        </DetailRow>
        {review.reviewed_at ? (
          <DetailRow label={t("reviews.reviewedAt")}>{formatDateTime(review.reviewed_at)}</DetailRow>
        ) : null}
      </dl>
      {/* //-------end-facts----// */}
    </div>
  );
}
