"use client";

import { useEffect, useRef, useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { NewspaperIcon, PlusIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { PaymentsPagination } from "@/app/(main)/dashboard/deposits/_components/payments-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import type { Post } from "@/lib/api/types/posts";
import { postsListQueryOptions } from "@/lib/query/posts";
import { cn } from "@/lib/utils";

import { PostEditorDialog } from "./post-editor-dialog";
import { PostRow } from "./post-row";
import { PostViewSheet } from "./post-view-sheet";

const pageSize = 10;

export function PostsWorkspace() {
  const { t, formatNumber } = useI18n();
  const [page, setPage] = useState(1);
  const [viewedId, setViewedId] = useState<string | null>(null);
  // `post` stays set while the dialog closes, so its text does not switch to "new post" during the animation.
  const [editor, setEditor] = useState<{ open: boolean; post: Post | null }>({ open: false, post: null });
  const topRef = useRef<HTMLDivElement>(null);

  //--------list----//
  const listQuery = useQuery(postsListQueryOptions({ page, size: pageSize }));
  const pageInfo = listQuery.data;
  // The previous page stays on screen until the new one arrives.
  const switching = listQuery.isPlaceholderData;
  const lastPage = pageInfo && !switching ? Math.max(1, pageInfo.pages) : null;

  // Deleting the only post on the last page leaves that page empty.
  useEffect(() => {
    if (lastPage !== null && page > lastPage) setPage(lastPage);
  }, [lastPage, page]);
  //-------end-list----//

  function changePage(next: number) {
    setPage(next);
    topRef.current?.scrollIntoView();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div ref={topRef} className="flex scroll-mt-20 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 font-semibold text-2xl tracking-tight">
            {t("posts.title")}
            {pageInfo && pageInfo.total > 0 ? (
              <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                {t("posts.totalCount", { count: formatNumber(pageInfo.total) })}
              </Badge>
            ) : null}
          </h1>
          <p className="text-muted-foreground text-sm">{t("posts.summary")}</p>
        </div>
        <Button className="self-start sm:self-auto" onClick={() => setEditor({ open: true, post: null })}>
          <PlusIcon data-icon="inline-start" />
          {t("posts.add")}
        </Button>
      </div>
      {/* //-------end-header----// */}

      {/* //--------content----// */}
      <Card className="gap-0 py-0">
        <CardContent className="p-0" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? (
            <div className="flex flex-col gap-4 p-4">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-20 w-full" />
              ))}
            </div>
          ) : null}

          {pageInfo && pageInfo.total === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <NewspaperIcon />
                </EmptyMedia>
                <EmptyTitle>{t("posts.emptyTitle")}</EmptyTitle>
                <EmptyDescription>{t("posts.emptyDescription")}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {pageInfo && pageInfo.items.length > 0 ? (
            <ul
              className={cn("divide-y transition-opacity", switching && "opacity-50")}
              aria-label={t("posts.title")}
              inert={switching}
            >
              {pageInfo.items.map((post) => (
                <li key={post.id}>
                  <PostRow
                    post={post}
                    onView={() => setViewedId(post.id)}
                    onEdit={() => setEditor({ open: true, post })}
                  />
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
      </Card>
      {/* //-------end-content----// */}

      <PostEditorDialog
        open={editor.open}
        post={editor.post}
        onOpenChange={(open) => setEditor((current) => ({ ...current, open }))}
        onCreated={() => setPage(1)}
      />
      <PostViewSheet postId={viewedId} onClose={() => setViewedId(null)} />
    </div>
  );
}
