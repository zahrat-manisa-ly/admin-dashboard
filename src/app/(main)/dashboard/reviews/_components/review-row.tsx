"use client";

import { EyeIcon, UserRoundIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { AdminReview } from "@/lib/api/types/reviews";
import { cn, getInitials } from "@/lib/utils";

import { ReviewStars } from "./review-stars";
import { ReviewVisibilitySwitch } from "./review-visibility";

//--------review-row----//
export function ReviewRow({ review, onView }: { review: AdminReview; onView: () => void }) {
  const { t } = useI18n();
  const name = review.user_name?.trim();
  const description = review.description?.trim();

  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      {/* //--------review----// */}
      {/* Hidden reviews fade, but their switch and button stay at full strength. */}
      <div className={cn("flex min-w-0 flex-1 items-start gap-3", !review.visible && "opacity-60")}>
        <Avatar size="lg">
          <AvatarFallback>
            {name ? getInitials(name).slice(0, 2) : <UserRoundIcon className="size-5" aria-hidden="true" />}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="min-w-0 truncate font-medium text-base">{name || t("reviews.customer")}</h2>
            <ReviewStars score={review.score} />
          </div>
          {description ? (
            // Direction follows the comment's own language, while the text stays aligned under the name.
            <p className="line-clamp-2 break-words text-sm leading-relaxed">
              <bdi>{description}</bdi>
            </p>
          ) : (
            <p className="text-muted-foreground text-sm italic">{t("reviews.noDescription")}</p>
          )}
        </div>
      </div>
      {/* //-------end-review----// */}

      {/* //--------actions----// */}
      <div className="flex shrink-0 items-center justify-between gap-3">
        <ReviewVisibilitySwitch
          review={review}
          label={name ? t("reviews.toggleLabel", { name }) : t("reviews.visibility")}
        />
        <Button variant="outline" size="sm" onClick={onView}>
          <EyeIcon data-icon="inline-start" />
          {t("reviews.view")}
        </Button>
      </div>
      {/* //-------end-actions----// */}
    </article>
  );
}
//-------end-review-row----//
