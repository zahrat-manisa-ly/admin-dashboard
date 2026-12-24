"use client";

import { type ReactNode, useState } from "react";

import { CheckIcon, XIcon } from "lucide-react";

import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useI18n } from "@/i18n/language-provider";
import type { KycDecisionRequest, KycReview } from "@/lib/api/types/kyc";

import { KycDecisionDialog } from "./kyc-decision-dialog";
import { KycDocument } from "./kyc-document";
import { KycStatusBadge } from "./kyc-status-badge";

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

//--------kyc-review-sheet----//
export function KycReviewSheet({ review, onClose }: { review: KycReview | null; onClose: () => void }) {
  const { t, inlineEnd, formatDateTime } = useI18n();
  const [action, setAction] = useState<KycDecisionRequest["action"] | null>(null);
  const name = review?.user_name?.trim();
  const reason = review?.rejection_reason?.trim();

  function close() {
    setAction(null);
    onClose();
  }

  return (
    <Sheet open={Boolean(review)} onOpenChange={(open) => !open && close()}>
      <SheetContent
        side={inlineEnd}
        className="gap-0 data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        showCloseButton={false}
      >
        <SheetHeader className="pe-12">
          <SheetTitle>{t("kyc.detailsTitle")}</SheetTitle>
          <SheetDescription>{t("kyc.detailsDescription")}</SheetDescription>
        </SheetHeader>
        <SheetCloseButton label={t("kyc.close")} />

        {review ? (
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4">
            {/* //--------documents----// */}
            <div className="grid gap-4 sm:grid-cols-2">
              <KycDocument key={`${review.id}-passport`} reviewId={review.id} document="passport" />
              <KycDocument key={`${review.id}-selfie`} reviewId={review.id} document="selfie" />
            </div>
            {/* //-------end-documents----// */}

            <Separator />

            {/* //--------facts----// */}
            <dl className="flex flex-col gap-2.5">
              <DetailRow label={t("kyc.status")}>
                <KycStatusBadge status={review.status} />
              </DetailRow>
              <DetailRow label={t("kyc.customer")}>
                <span className="break-words">{name || "-"}</span>
              </DetailRow>
              <DetailRow label={t("kyc.createdAt")}>{formatDateTime(review.created_at)}</DetailRow>
              {review.status !== "pending" ? (
                <DetailRow label={t("kyc.reviewedBy")}>
                  <span className="break-words">{review.reviewed_by_name?.trim() || "-"}</span>
                </DetailRow>
              ) : null}
              {review.reviewed_at ? (
                <DetailRow label={t("kyc.reviewedAt")}>{formatDateTime(review.reviewed_at)}</DetailRow>
              ) : null}
            </dl>
            {/* //-------end-facts----// */}

            {/* //--------rejection-reason----// */}
            {review.status === "rejected" ? (
              <section className="flex flex-col gap-2">
                <h3 className="font-medium text-sm">{t("kyc.reason")}</h3>
                <p dir={reason ? "auto" : undefined} className="whitespace-pre-wrap break-words text-sm">
                  {reason || t("kyc.noReason")}
                </p>
              </section>
            ) : null}
            {/* //-------end-rejection-reason----// */}
          </div>
        ) : null}

        {/* //--------decision----// */}
        {review?.status === "pending" ? (
          <SheetFooter className="flex-row justify-end border-t">
            <Button variant="destructive" onClick={() => setAction("reject")}>
              <XIcon data-icon="inline-start" />
              {t("kyc.reject")}
            </Button>
            <Button onClick={() => setAction("approve")}>
              <CheckIcon data-icon="inline-start" />
              {t("kyc.approve")}
            </Button>
          </SheetFooter>
        ) : null}

        {review && action ? (
          <KycDecisionDialog reviewId={review.id} action={action} onClose={() => setAction(null)} onDecided={close} />
        ) : null}
        {/* //-------end-decision----// */}
      </SheetContent>
    </Sheet>
  );
}
//-------end-kyc-review-sheet----//
