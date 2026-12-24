"use client";

import { useRef, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, UsersIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { PaymentsPagination } from "@/app/(main)/dashboard/deposits/_components/payments-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import type { PromotionGroup } from "@/lib/api/types/promotions";
import { promotionGroupsQueryOptions } from "@/lib/query/promotions";
import { cn } from "@/lib/utils";

import { GroupEditorDialog } from "./group-editor-dialog";

const pageSize = 10;

export function GroupsPanel() {
  const { t, formatNumber } = useI18n();
  const [page, setPage] = useState(1);
  // `null` is closed; an editor without a group creates one.
  const [editor, setEditor] = useState<{ group: PromotionGroup | null } | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  //--------list----//
  const listQuery = useQuery(promotionGroupsQueryOptions({ page, size: pageSize }));
  const pageInfo = listQuery.data;
  const switching = listQuery.isPlaceholderData;
  //-------end-list----//

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView();
  }

  return (
    <>
      <Card ref={topRef} className="scroll-mt-20 gap-0 py-0">
        {/* //--------toolbar----// */}
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b py-4!">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="text-muted-foreground text-sm">{t("promotions.groupsSummary")}</p>
            {pageInfo && pageInfo.total > 0 ? (
              <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                {t("promotions.totalCount", { count: formatNumber(pageInfo.total) })}
              </Badge>
            ) : null}
          </div>
          <Button size="sm" onClick={() => setEditor({ group: null })}>
            <PlusIcon data-icon="inline-start" />
            {t("promotions.groupAdd")}
          </Button>
        </CardHeader>
        {/* //-------end-toolbar----// */}

        {/* //--------content----// */}
        <CardContent className="p-0" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? (
            <div className="flex flex-col gap-4 p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-12 w-full" />
              ))}
            </div>
          ) : null}

          {pageInfo && pageInfo.items.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>{t("promotions.groupEmptyTitle")}</EmptyTitle>
                <EmptyDescription>{t("promotions.groupEmptyDescription")}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {pageInfo && pageInfo.items.length > 0 ? (
            <ul
              className={cn("divide-y transition-opacity", switching && "opacity-50")}
              aria-label={t("promotions.tabGroups")}
              inert={switching}
            >
              {pageInfo.items.map((group) => (
                <li key={group.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="break-words font-medium text-sm">
                      <bdi>{group.name}</bdi>
                    </h2>
                    <p className="text-muted-foreground text-xs">
                      {t("promotions.groupCustomers", { count: formatNumber(group.customer_ids.length) })}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    aria-label={t("promotions.editLabel", { name: group.name })}
                    onClick={() => setEditor({ group })}
                  >
                    <PencilIcon data-icon="inline-start" />
                    {t("promotions.edit")}
                  </Button>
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
        <GroupEditorDialog group={editor.group} onClose={() => setEditor(null)} onCreated={() => setPage(1)} />
      ) : null}
    </>
  );
}
