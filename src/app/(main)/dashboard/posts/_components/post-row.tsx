"use client";

import { useState } from "react";

import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { Post } from "@/lib/api/types/posts";

import { PostDeleteDialog } from "./post-delete-dialog";

//--------post-row----//
export function PostRow({ post, onView, onEdit }: { post: Post; onView: () => void; onEdit: () => void }) {
  const { t } = useI18n();
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <h2 className="line-clamp-2 min-w-0 flex-1 break-words font-medium">
        <bdi>{post.title}</bdi>
      </h2>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="outline" size="sm" onClick={onView}>
          <EyeIcon data-icon="inline-start" />
          {t("posts.view")}
        </Button>
        <Button variant="outline" size="sm" onClick={onEdit}>
          <PencilIcon data-icon="inline-start" />
          {t("posts.edit")}
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive hover:text-destructive"
          aria-label={t("posts.delete")}
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2Icon />
        </Button>
      </div>
      <PostDeleteDialog post={post} open={deleteOpen} onOpenChange={setDeleteOpen} />
    </article>
  );
}
//-------end-post-row----//
