"use client";

import { useState } from "react";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon, PencilIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { promotionQueryOptions } from "@/lib/query/promotions";

import { PromotionDetails } from "./promotion-details";
import { PromotionEditorDialog } from "./promotion-editor-dialog";
import { kindLabels, PromotionStatusBadge } from "./promotion-labels";

export function PromotionDetailsWorkspace({ promotionId }: { promotionId: string }) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const detailQuery = useQuery(promotionQueryOptions(promotionId));
  const promotion = detailQuery.data;

  return (
    <div className="flex flex-col gap-5" aria-busy={detailQuery.isFetching}>
      {/* //--------header----// */}
      <div className="flex flex-col items-start gap-3">
        <Button asChild variant="ghost" size="sm" className="-ms-2">
          <Link href="/dashboard/promotions">
            <ArrowLeftIcon data-icon="inline-start" className="rtl:rotate-180" />
            {t("promotions.back")}
          </Link>
        </Button>
        {promotion ? (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="min-w-0 break-words font-semibold text-2xl tracking-tight">
                <bdi>{promotion.name}</bdi>
              </h1>
              <PromotionStatusBadge status={promotion.status} />
              <Badge variant="outline">{t(kindLabels[promotion.kind])}</Badge>
            </div>
            <Button className="shrink-0 self-start sm:self-auto" onClick={() => setEditing(true)}>
              <PencilIcon data-icon="inline-start" />
              {t("promotions.edit")}
            </Button>
          </div>
        ) : null}
      </div>
      {/* //-------end-header----// */}

      {/* //--------content----// */}
      {detailQuery.isPending ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
          <Skeleton className="h-48 lg:col-span-3" />
        </div>
      ) : null}
      {promotion ? <PromotionDetails promotion={promotion} /> : null}
      {!detailQuery.isPending && !promotion ? (
        <AccessError error={detailQuery.error} retry={() => void detailQuery.refetch()} busy={detailQuery.isFetching} />
      ) : null}
      {/* //-------end-content----// */}

      {editing ? <PromotionEditorDialog promotionId={promotionId} onClose={() => setEditing(false)} /> : null}
    </div>
  );
}
