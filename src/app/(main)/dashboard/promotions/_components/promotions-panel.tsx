"use client";

import { useRef, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon, TicketPercentIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { PaymentsPagination } from "@/app/(main)/dashboard/deposits/_components/payments-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/i18n/language-provider";
import type { PromotionKind } from "@/lib/api/types/promotions";
import { promotionsListQueryOptions } from "@/lib/query/promotions";
import { cn } from "@/lib/utils";

import { PromotionEditorDialog } from "./promotion-editor-dialog";
import { PromotionRow } from "./promotion-row";

const pageSize = 10;

//--------kind-filter----//
type KindFilter = "all" | PromotionKind;

const filterOptions: ReadonlyArray<{ value: KindFilter; label: string }> = [
  { value: "all", label: "promotions.filterAll" },
  { value: "discount", label: "promotions.filterDiscount" },
  { value: "coupon", label: "promotions.filterCoupon" },
];

// The default selected style is a faint gray that is hard to tell apart from the other options.
const activeFilterClass =
  "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90 data-[state=on]:hover:text-primary-foreground";
//-------end-kind-filter----//

export function PromotionsPanel() {
  const { t, formatNumber, direction } = useI18n();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<KindFilter>("all");
  // `null` is closed; an editor without an id creates a promotion.
  const [editor, setEditor] = useState<{ id: string | null } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  //--------list----//
  const listQuery = useQuery(
    promotionsListQueryOptions({ page, size: pageSize, kind: filter === "all" ? null : filter }),
  );
  const pageInfo = listQuery.data;
  // The previous page or filter stays on screen until the new one arrives.
  const switching = listQuery.isPlaceholderData;
  //-------end-list----//

  function changeFilter(next: KindFilter) {
    setFilter(next);
    setPage(1);
  }

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView();
  }

  return (
    <>
      <Card ref={topRef} className="scroll-mt-20 gap-0 py-0">
        {/* //--------toolbar----// */}
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b py-4!">
          <div className="flex flex-wrap items-center gap-3">
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              spacing={1}
              dir={direction}
              aria-label={t("promotions.filterLabel")}
              value={filter}
              onValueChange={(next) => {
                const option = filterOptions.find((item) => item.value === next);
                if (option) changeFilter(option.value);
              }}
            >
              {filterOptions.map((option) => (
                <ToggleGroupItem key={option.value} value={option.value} className={activeFilterClass}>
                  {t(option.label)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {pageInfo && pageInfo.total > 0 && !switching ? (
              <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                {t("promotions.totalCount", { count: formatNumber(pageInfo.total) })}
              </Badge>
            ) : null}
            {switching ? <Spinner className="text-muted-foreground" aria-label={t("promotions.loading")} /> : null}
          </div>
          <Button size="sm" onClick={() => setEditor({ id: null })}>
            <PlusIcon data-icon="inline-start" />
            {t("promotions.add")}
          </Button>
        </CardHeader>
        {/* //-------end-toolbar----// */}

        {/* //--------content----// */}
        <CardContent className="p-0" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? (
            <div className="flex flex-col gap-4 p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-16 w-full" />
              ))}
            </div>
          ) : null}

          {pageInfo && pageInfo.items.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <TicketPercentIcon />
                </EmptyMedia>
                <EmptyTitle>{t(filter === "all" ? "promotions.emptyTitle" : "promotions.emptyFilterTitle")}</EmptyTitle>
                <EmptyDescription>
                  {t(filter === "all" ? "promotions.emptyDescription" : "promotions.emptyFilterDescription")}
                </EmptyDescription>
              </EmptyHeader>
              {filter !== "all" ? (
                <EmptyContent>
                  <Button variant="outline" onClick={() => changeFilter("all")}>
                    {t("promotions.showAll")}
                  </Button>
                </EmptyContent>
              ) : null}
            </Empty>
          ) : null}

          {pageInfo && pageInfo.items.length > 0 ? (
            <ul
              className={cn("divide-y transition-opacity", switching && "opacity-50")}
              aria-label={t("promotions.tabPromotions")}
              inert={switching}
            >
              {pageInfo.items.map((promotion) => (
                <li key={promotion.id}>
                  <PromotionRow promotion={promotion} onEdit={() => setEditor({ id: promotion.id })} />
                </li>
              ))}
            </ul>
          ) : null}

          {pageInfo && pageInfo.pages > 1 ? (
            <div className="px-4 pb-4">
              <PaymentsPagination page={pageInfo} onPageChange={changePage} />
            </div>
          ) : null}

          {!listQuery.isPending && !pageInfo ? (
            <div className="p-4">
              <AccessError error={listQuery.error} retry={() => void listQuery.refetch()} busy={listQuery.isFetching} />
            </div>
          ) : null}
        </CardContent>
        {/* //-------end-content----// */}
      </Card>

      {editor ? (
        <PromotionEditorDialog
          promotionId={editor.id}
          onClose={() => setEditor(null)}
          onCreated={() => changeFilter("all")}
        />
      ) : null}
    </>
  );
}
