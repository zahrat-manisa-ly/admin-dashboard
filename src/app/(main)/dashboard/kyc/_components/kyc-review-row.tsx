"use client";

import { EyeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { KycReview } from "@/lib/api/types/kyc";

import { KycStatusBadge } from "./kyc-status-badge";

//--------kyc-review-row----//
export function KycReviewRow({ review, onView }: { review: KycReview; onView: () => void }) {
  const { t, formatDateTime } = useI18n();
  const name = review.user_name?.trim();
  const reason = review.rejection_reason?.trim();

  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 text-muted-foreground text-sm">{t("kyc.customer")}:</span>
          <span className="truncate font-medium text-sm">{name || "-"}</span>
          <KycStatusBadge status={review.status} />
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-xs">
          <span>
            {t("kyc.createdAt")}: <time dateTime={review.created_at}>{formatDateTime(review.created_at)}</time>
          </span>
          {review.status !== "pending" ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t("kyc.reviewedBy")}: {review.reviewed_by_name?.trim() || "-"}
              </span>
            </>
          ) : null}
          {review.reviewed_at ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t("kyc.reviewedAt")}: <time dateTime={review.reviewed_at}>{formatDateTime(review.reviewed_at)}</time>
              </span>
            </>
          ) : null}
        </div>
        {reason ? (
          <p dir="auto" className="line-clamp-2 break-words text-sm">
            {reason}
          </p>
        ) : null}
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start sm:self-center"
        aria-label={name ? t("kyc.openLabel", { customer: name }) : undefined}
        onClick={onView}
      >
        <EyeIcon data-icon="inline-start" />
        {review.status === "pending" ? t("kyc.review") : t("kyc.view")}
      </Button>
    </article>
  );
}
//-------end-kyc-review-row----//
