"use client";

import { useEffect, useRef, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { IdCardIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { PaymentsPagination } from "@/app/(main)/dashboard/deposits/_components/payments-pagination";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/i18n/language-provider";
import type { KycReview, KycStatus } from "@/lib/api/types/kyc";
import { kycReviewsListQueryOptions } from "@/lib/query/kyc";
import { cn } from "@/lib/utils";

import { KycReviewRow } from "./kyc-review-row";
import { KycReviewSheet } from "./kyc-review-sheet";

const pageSize = 10;

//--------status-filter----//
const filterOptions: ReadonlyArray<{ value: KycStatus; label: string }> = [
  { value: "pending", label: "kyc.filterPending" },
  { value: "approved", label: "kyc.filterApproved" },
  { value: "rejected", label: "kyc.filterRejected" },
];

const emptyMessages: Record<KycStatus, { title: string; description: string }> = {
  pending: { title: "kyc.emptyPendingTitle", description: "kyc.emptyPendingDescription" },
  approved: { title: "kyc.emptyApprovedTitle", description: "kyc.emptyApprovedDescription" },
  rejected: { title: "kyc.emptyRejectedTitle", description: "kyc.emptyRejectedDescription" },
};

// The default selected style is a faint gray that is hard to tell apart from the other options.
const activeFilterClass =
  "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90 data-[state=on]:hover:text-primary-foreground";
//-------end-status-filter----//

export function KycWorkspace() {
  const { t, formatNumber, direction } = useI18n();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<KycStatus>("pending");
  // The API has no endpoint for one review, so the sheet shows the row that was opened.
  const [selected, setSelected] = useState<KycReview | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  //--------list----//
  const listQuery = useQuery(kycReviewsListQueryOptions({ status, page, size: pageSize }));
  const pageInfo = listQuery.data;
  // The previous page or filter stays on screen until the new one arrives.
  const switching = listQuery.isPlaceholderData;
  const lastPage = pageInfo && !switching ? Math.max(1, pageInfo.pages) : null;

  // A decision removes the review from the pending list and can empty the last page.
  useEffect(() => {
    if (lastPage !== null && page > lastPage) setPage(lastPage);
  }, [lastPage, page]);
  //-------end-list----//

  function changeStatus(next: string) {
    const option = filterOptions.find(({ value }) => value === next);
    if (!option) return;
    setStatus(option.value);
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
        <h1 className="font-semibold text-2xl tracking-tight">{t("kyc.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("kyc.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      <Card className="gap-0 py-0">
        {/* //--------toolbar----// */}
        <CardHeader className="flex flex-wrap items-center gap-3 border-b py-4!">
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={1}
            dir={direction}
            aria-label={t("kyc.filterLabel")}
            value={status}
            onValueChange={changeStatus}
          >
            {filterOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value} className={activeFilterClass}>
                {t(option.label)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {switching ? <Spinner className="text-muted-foreground" aria-label={t("kyc.loading")} /> : null}
          {pageInfo && !switching && pageInfo.total > 0 ? (
            <Badge variant="secondary" className="ms-auto">
              {t("kyc.totalCount", { count: formatNumber(pageInfo.total) })}
            </Badge>
          ) : null}
        </CardHeader>
        {/* //-------end-toolbar----// */}

        {/* //--------content----// */}
        <CardContent className="p-0" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? (
            <div className="flex flex-col gap-4 p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-14 w-full" />
              ))}
            </div>
          ) : null}

          {pageInfo && !switching && pageInfo.items.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IdCardIcon />
                </EmptyMedia>
                <EmptyTitle>{t(emptyMessages[status].title)}</EmptyTitle>
                <EmptyDescription>{t(emptyMessages[status].description)}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {pageInfo && switching && pageInfo.items.length === 0 ? (
            <div className="p-4">
              <Skeleton className="h-14 w-full" />
            </div>
          ) : null}

          {pageInfo && pageInfo.items.length > 0 ? (
            <ul
              className={cn("divide-y transition-opacity", switching && "opacity-50")}
              aria-label={t("kyc.title")}
              inert={switching}
            >
              {pageInfo.items.map((review) => (
                <li key={review.id}>
                  <KycReviewRow review={review} onView={() => setSelected(review)} />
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

      <KycReviewSheet review={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
