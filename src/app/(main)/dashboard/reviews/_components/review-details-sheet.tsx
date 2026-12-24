"use client";

import { useQuery } from "@tanstack/react-query";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminReviewQueryOptions } from "@/lib/query/reviews";

import { ReviewDetails } from "./review-details";

//--------review-details-sheet----//
export function ReviewDetailsSheet({ reviewId, onClose }: { reviewId: string | null; onClose: () => void }) {
  const { t, inlineEnd } = useI18n();
  const detailQuery = useQuery(adminReviewQueryOptions(reviewId));

  return (
    <Sheet open={Boolean(reviewId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side={inlineEnd} className="overflow-y-auto" showCloseButton={false}>
        <SheetHeader className="pe-12">
          <SheetTitle>{t("reviews.detailsTitle")}</SheetTitle>
          <SheetDescription>{t("reviews.detailsDescription")}</SheetDescription>
        </SheetHeader>
        <SheetCloseButton label={t("reviews.close")} />
        <div className="flex flex-col gap-4 px-4 pb-4" aria-busy={detailQuery.isFetching}>
          {detailQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {detailQuery.data ? <ReviewDetails review={detailQuery.data} /> : null}
          {reviewId && !detailQuery.isPending && !detailQuery.data ? (
            <AccessError
              error={detailQuery.error}
              retry={() => void detailQuery.refetch()}
              busy={detailQuery.isFetching}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
//-------end-review-details-sheet----//
