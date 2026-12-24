"use client";

import { EyeIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { AdminReview } from "@/lib/api/types/reviews";
import { cn } from "@/lib/utils";

import { ReviewStars } from "./review-stars";
import { ReviewVisibilitySwitch } from "./review-visibility";

//--------review-row----//
export function ReviewRow({ review, onView }: { review: AdminReview; onView: () => void }) {
  const { t, formatDate } = useI18n();
  const name = review.user_name?.trim();
  const description = review.description?.trim();

  return (
    <article
      className={cn(
        "flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6",
        !review.visible && "bg-muted/50 text-muted-foreground",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className={cn("flex", !review.visible && "opacity-60")}>
          <ReviewStars score={review.score} />
        </div>
        {description ? (
          <p dir="auto" className="line-clamp-2 break-words text-sm">
            {description}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm italic">{t("reviews.noDescription")}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-xs">
          <span>
            {t("reviews.customer")}:{" "}
            <span className={cn("font-medium", review.visible && "text-foreground")}>{name || "-"}</span>
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={review.created_at}>{formatDate(review.created_at)}</time>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3">
        <ReviewVisibilitySwitch
          review={review}
          label={name ? t("reviews.toggleLabel", { name }) : t("reviews.visibility")}
        />
        <Button variant="outline" size="sm" className="text-foreground" onClick={onView}>
          <EyeIcon data-icon="inline-start" />
          {t("reviews.view")}
        </Button>
      </div>
    </article>
  );
}
//-------end-review-row----//
