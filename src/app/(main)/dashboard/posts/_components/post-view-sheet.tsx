"use client";

import { useQuery } from "@tanstack/react-query";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { postQueryOptions } from "@/lib/query/posts";

import { MarkdownContent } from "./markdown-content";

//--------post-view-sheet----//
export function PostViewSheet({ postId, onClose }: { postId: string | null; onClose: () => void }) {
  const { t, inlineEnd, formatDateTime } = useI18n();
  const postQuery = useQuery(postQueryOptions(postId));
  const post = postQuery.data;

  return (
    <Sheet open={Boolean(postId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={inlineEnd}
        className="overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        showCloseButton={false}
      >
        <SheetHeader className="border-b pe-12">
          <SheetTitle className="break-words">{post?.title ?? t("posts.viewTitle")}</SheetTitle>
          <SheetDescription className={post ? "flex flex-wrap gap-x-4 gap-y-1" : "sr-only"}>
            {post ? (
              <>
                <span>
                  {t("posts.createdAt")}: <time dateTime={post.created_at}>{formatDateTime(post.created_at)}</time>
                </span>
                <span>
                  {t("posts.updatedAt")}: <time dateTime={post.updated_at}>{formatDateTime(post.updated_at)}</time>
                </span>
              </>
            ) : (
              t("posts.viewDescription")
            )}
          </SheetDescription>
        </SheetHeader>
        <SheetCloseButton label={t("posts.close")} />
        <div className="px-4 pb-4" aria-busy={postQuery.isFetching}>
          {postQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {post ? <MarkdownContent>{post.body}</MarkdownContent> : null}
          {!postQuery.isPending && !post ? (
            <AccessError error={postQuery.error} retry={() => void postQuery.refetch()} busy={postQuery.isFetching} />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
//-------end-post-view-sheet----//
