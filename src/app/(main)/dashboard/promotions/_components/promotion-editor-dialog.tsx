"use client";

import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { promotionQueryOptions } from "@/lib/query/promotions";

import { DiscardDialog } from "./discard-dialog";
import { PromotionEditorForm } from "./promotion-editor-form";

/** Creates a promotion when `promotionId` is null, otherwise edits it. Mount it only while it is open. */
export function PromotionEditorDialog({
  promotionId,
  onClose,
  onCreated,
}: {
  promotionId: string | null;
  onClose: () => void;
  onCreated?: () => void;
}) {
  const { t } = useI18n();
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  //--------load----//
  // Saving replaces the whole promotion, so the form always starts from a fresh copy instead of a cached one.
  const detailQuery = useQuery({
    ...promotionQueryOptions(promotionId),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const loaded = detailQuery.isFetchedAfterMount && detailQuery.isSuccess;
  const failed = detailQuery.isError && !detailQuery.isFetching;
  //-------end-load----//

  function requestClose() {
    if (busy) return;
    if (dirty) setDiscardOpen(true);
    else onClose();
  }

  const formProps = { onDirtyChange: setDirty, onBusyChange: setBusy, onCancel: requestClose };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t(promotionId ? "promotions.editTitle" : "promotions.addTitle")}</DialogTitle>
            <DialogDescription>
              {t(promotionId ? "promotions.editDescription" : "promotions.addDescription")}
            </DialogDescription>
          </DialogHeader>
          {promotionId === null ? (
            <PromotionEditorForm
              promotion={null}
              {...formProps}
              onSaved={() => {
                onCreated?.();
                onClose();
              }}
            />
          ) : null}
          {promotionId && loaded && detailQuery.data ? (
            <PromotionEditorForm promotion={detailQuery.data} {...formProps} onSaved={onClose} />
          ) : null}
          {promotionId && !loaded && !failed ? <Skeleton className="h-96 w-full" /> : null}
          {promotionId && failed ? (
            <AccessError error={detailQuery.error} retry={() => void detailQuery.refetch()} />
          ) : null}
        </DialogContent>
      </Dialog>
      <DiscardDialog open={discardOpen} onOpenChange={setDiscardOpen} onDiscard={onClose} />
    </>
  );
}
