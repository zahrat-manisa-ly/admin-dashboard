"use client";

import { StarIcon } from "lucide-react";

import { useI18n } from "@/i18n/language-provider";

const positions = [1, 2, 3, 4, 5] as const;

//--------review-stars----//
/** Scores move in steps of 0.5, so each star is empty, half, or full. */
export function ReviewStars({ score }: { score: number }) {
  const { t, formatNumber } = useI18n();

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {positions.map((position) => {
          const fill = Math.min(1, Math.max(0, score - position + 1));
          return (
            <span key={position} className="relative size-4 shrink-0">
              <StarIcon className="size-4 text-muted-foreground/40" />
              {fill > 0 ? (
                <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                  <StarIcon className="size-4 max-w-none fill-amber-500 text-amber-500" />
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
      <span className="font-medium text-sm tabular-nums" aria-hidden="true">
        {formatNumber(score)}
      </span>
      <span className="sr-only">{t("reviews.scoreLabel", { score: formatNumber(score) })}</span>
    </span>
  );
}
//-------end-review-stars----//
