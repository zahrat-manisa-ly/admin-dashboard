"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { PlusIcon, ScrollTextIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { PaymentsPagination } from "@/app/(main)/dashboard/deposits/_components/payments-pagination";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import type { TermsVersion } from "@/lib/api/types/terms";
import { termsListQueryOptions } from "@/lib/query/terms";
import { cn } from "@/lib/utils";

import { TermsPublishDialog } from "./terms-publish-dialog";
import { TermsRow } from "./terms-row";
import { TermsViewSheet } from "./terms-view-sheet";

const pageSize = 10;

//--------terms-card----//
export function TermsCard() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [viewedId, setViewedId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<TermsVersion | null>(null);

  //--------list----//
  const listQuery = useQuery(termsListQueryOptions({ page, size: pageSize }));
  const pageInfo = listQuery.data;
  // The previous page stays on screen until the new one arrives.
  const switching = listQuery.isPlaceholderData;
  const lastPage = pageInfo && !switching ? Math.max(1, pageInfo.pages) : null;

  useEffect(() => {
    if (lastPage !== null && page > lastPage) setPage(lastPage);
  }, [lastPage, page]);
  //-------end-list----//

  return (
    <Card className="gap-0 py-0">
      {/* //--------header----// */}
      <CardHeader className="border-b pt-(--card-spacing)">
        <CardTitle>{t("settings.termsTitle")}</CardTitle>
        <CardDescription>{t("settings.termsDescription")}</CardDescription>
        <CardAction>
          <Button asChild size="sm">
            <Link href="/dashboard/settings/terms/new">
              <PlusIcon data-icon="inline-start" />
              {t("settings.termsAdd")}
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      {/* //-------end-header----// */}

      {/* //--------content----// */}
      <CardContent className="p-0" aria-busy={listQuery.isFetching}>
        {listQuery.isPending ? (
          <div className="flex flex-col gap-4 p-4">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-14 w-full" />
            ))}
          </div>
        ) : null}

        {pageInfo && pageInfo.total === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ScrollTextIcon />
              </EmptyMedia>
              <EmptyTitle>{t("settings.termsEmptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("settings.termsEmptyDescription")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : null}

        {pageInfo && pageInfo.items.length > 0 ? (
          <ul
            className={cn("divide-y transition-opacity", switching && "opacity-50")}
            aria-label={t("settings.termsTitle")}
            inert={switching}
          >
            {pageInfo.items.map((terms) => (
              <li key={terms.id}>
                <TermsRow terms={terms} onView={() => setViewedId(terms.id)} onPublish={() => setPublishing(terms)} />
              </li>
            ))}
          </ul>
        ) : null}

        {pageInfo && pageInfo.pages > 1 ? (
          <div className="px-4 pb-4">
            <PaymentsPagination page={pageInfo} onPageChange={setPage} />
          </div>
        ) : null}

        {!listQuery.isPending && !pageInfo ? (
          <div className="p-4">
            <AccessError error={listQuery.error} retry={() => void listQuery.refetch()} busy={listQuery.isFetching} />
          </div>
        ) : null}
      </CardContent>
      {/* //-------end-content----// */}

      {publishing ? <TermsPublishDialog terms={publishing} onClose={() => setPublishing(null)} /> : null}
      <TermsViewSheet termsId={viewedId} onClose={() => setViewedId(null)} />
    </Card>
  );
}
//-------end-terms-card----//
