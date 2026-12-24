"use client";

import { useEffect, useRef, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { StarIcon } from "lucide-react";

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
import { adminReviewsListQueryOptions } from "@/lib/query/reviews";
import { cn } from "@/lib/utils";

import { ReviewDetailsSheet } from "./review-details-sheet";
import { ReviewRow } from "./review-row";

const pageSize = 10;

//--------visibility-filter----//
type VisibilityFilter = "all" | "visible" | "hidden";

const visibleParam: Record<VisibilityFilter, boolean | null> = { all: null, visible: true, hidden: false };

function isVisibilityFilter(value: string): value is VisibilityFilter {
  return value in visibleParam;
}

const filterOptions: ReadonlyArray<{ value: VisibilityFilter; label: string }> = [
  { value: "all", label: "reviews.filterAll" },
  { value: "visible", label: "reviews.filterVisible" },
  { value: "hidden", label: "reviews.filterHidden" },
];

// The default selected style is a faint gray that is hard to tell apart from the other options.
const activeFilterClass =
  "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90 data-[state=on]:hover:text-primary-foreground";
//-------end-visibility-filter----//

export function ReviewsWorkspace() {
  const { t, formatNumber, direction } = useI18n();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<VisibilityFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  //--------list----//
  const listQuery = useQuery(adminReviewsListQueryOptions({ page, size: pageSize, visible: visibleParam[filter] }));
  const pageInfo = listQuery.data;
  // The previous page or filter stays on screen until the new one arrives.
  const switching = listQuery.isPlaceholderData;
  const lastPage = pageInfo && !switching ? Math.max(1, pageInfo.pages) : null;

  // Changing a review's visibility can remove it from a filtered list and empty the last page.
  useEffect(() => {
    if (lastPage !== null && page > lastPage) setPage(lastPage);
  }, [lastPage, page]);
  //-------end-list----//

  function changeFilter(next: VisibilityFilter) {
    setFilter(next);
    setPage(1);
  }

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div ref={topRef} className="flex scroll-mt-20 flex-col gap-1">
        <h1 className="flex items-center gap-2 font-semibold text-2xl tracking-tight">
          {t("reviews.title")}
          {pageInfo && pageInfo.total > 0 ? (
            <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
              {t("reviews.totalCount", { count: formatNumber(pageInfo.total) })}
            </Badge>
          ) : null}
        </h1>
        <p className="text-muted-foreground text-sm">{t("reviews.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      <Card className="gap-0 py-0">
        {/* //--------toolbar----// */}
        <CardHeader className="flex items-center gap-3 border-b py-4!">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={1}
            dir={direction}
            aria-label={t("reviews.filterLabel")}
            value={filter}
            onValueChange={(next) => {
              if (isVisibilityFilter(next)) changeFilter(next);
            }}
          >
            {filterOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className={activeFilterClass}>
                {t(option.label)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {switching ? <Spinner className="text-muted-foreground" aria-label={t("reviews.loading")} /> : null}
        </CardHeader>
        {/* //-------end-toolbar----// */}

        {/* //--------content----// */}
        <CardContent className="p-0" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? (
            <div className="flex flex-col gap-4 p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-20 w-full" />
              ))}
            </div>
          ) : null}

          {pageInfo && pageInfo.items.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <StarIcon />
                </EmptyMedia>
                <EmptyTitle>{filter === "all" ? t("reviews.emptyTitle") : t("reviews.emptyFilterTitle")}</EmptyTitle>
                <EmptyDescription>
                  {filter === "all" ? t("reviews.emptyDescription") : t("reviews.emptyFilterDescription")}
                </EmptyDescription>
              </EmptyHeader>
              {filter !== "all" ? (
                <EmptyContent>
                  <Button variant="outline" onClick={() => changeFilter("all")}>
                    {t("reviews.showAll")}
                  </Button>
                </EmptyContent>
              ) : null}
            </Empty>
          ) : null}

          {pageInfo && pageInfo.items.length > 0 ? (
            <ul
              className={cn("divide-y transition-opacity", switching && "opacity-50")}
              aria-label={t("reviews.title")}
              inert={switching}
            >
              {pageInfo.items.map((review) => (
                <li key={review.id}>
                  <ReviewRow review={review} onView={() => setSelectedId(review.id)} />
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

      <ReviewDetailsSheet reviewId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
