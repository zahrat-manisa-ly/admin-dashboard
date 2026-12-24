"use client";

import { useEffect, useId, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { postsApi } from "@/lib/api/services/posts";
import type { CreatePostRequest, Post, UpdatePostRequest } from "@/lib/api/types/posts";
import { notify } from "@/lib/notify";
import { postKeys } from "@/lib/query/keys";

import { MarkdownEditor } from "./markdown-editor";
import { maxBodyLength, maxTitleLength } from "./post-rules";

/** Creates a post when `post` is null, otherwise edits it. */
export function PostEditorDialog({
  open,
  post,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  post: Post | null;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const titleId = useId();
  const bodyId = useId();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  //--------reset----//
  useEffect(() => {
    if (open) {
      setTitle(post?.title ?? "");
      setBody(post?.body ?? "");
      setSubmitted(false);
    }
  }, [open, post]);
  //-------end-reset----//

  //--------validation----//
  const titleMissing = submitted && !title.trim();
  const bodyMissing = submitted && !body.trim();
  const bodyTooLong = body.length > maxBodyLength;
  const titleChanged = title.trim() !== (post?.title ?? "");
  const bodyChanged = body !== (post?.body ?? "");
  const dirty = titleChanged || bodyChanged;
  //-------end-validation----//

  //--------save----//
  const saveMutation = useMutation({
    mutationFn: (input: CreatePostRequest) => {
      if (!post) return postsApi.create(input);
      const changes: UpdatePostRequest = {
        ...(titleChanged ? { title: input.title } : {}),
        ...(bodyChanged ? { body: input.body } : {}),
      };
      return postsApi.update(post.id, changes);
    },
    onSuccess: () => {
      notify.success(t(post ? "posts.updateSuccess" : "posts.createSuccess"));
      onOpenChange(false);
      if (!post) onCreated();
      void queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-save----//

  function requestClose() {
    if (saveMutation.isPending) return;
    if (dirty) setDiscardOpen(true);
    else onOpenChange(false);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && requestClose()}>
        <DialogContent aria-describedby={undefined} className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl">
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              if (!title.trim() || !body.trim() || bodyTooLong) return;
              if (!dirty) {
                onOpenChange(false);
                return;
              }
              saveMutation.mutate({ title: title.trim(), body });
            }}
          >
            <DialogHeader>
              <DialogTitle>{t(post ? "posts.editTitle" : "posts.addTitle")}</DialogTitle>
            </DialogHeader>

            <FieldGroup className="gap-4">
              {/* //--------title-field----// */}
              <Field data-invalid={titleMissing}>
                <FieldLabel htmlFor={titleId}>{t("posts.titleLabel")}</FieldLabel>
                <Input
                  id={titleId}
                  dir="auto"
                  value={title}
                  maxLength={maxTitleLength}
                  disabled={saveMutation.isPending}
                  aria-invalid={titleMissing}
                  onChange={(event) => setTitle(event.target.value)}
                />
                {titleMissing ? <FieldError>{t("posts.titleRequired")}</FieldError> : null}
              </Field>
              {/* //-------end-title-field----// */}

              {/* //--------body-field----// */}
              <Field data-invalid={bodyMissing || bodyTooLong}>
                <FieldLabel htmlFor={bodyId}>{t("posts.bodyLabel")}</FieldLabel>
                <MarkdownEditor
                  id={bodyId}
                  value={body}
                  onChange={setBody}
                  invalid={bodyMissing || bodyTooLong}
                  disabled={saveMutation.isPending}
                />
                {bodyMissing ? <FieldError>{t("posts.bodyRequired")}</FieldError> : null}
                {bodyTooLong ? (
                  <FieldError>{t("posts.bodyTooLong", { max: formatNumber(maxBodyLength) })}</FieldError>
                ) : null}
              </Field>
              {/* //-------end-body-field----// */}
            </FieldGroup>

            <DialogFooter>
              <Button type="button" variant="outline" disabled={saveMutation.isPending} onClick={requestClose}>
                {t("posts.cancel")}
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? <Spinner data-icon="inline-start" /> : null}
                {t(post ? "posts.save" : "posts.publish")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* //--------confirm-discard----// */}
      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("posts.discardTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("posts.discardDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("posts.keepEditing")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => onOpenChange(false)}>
              {t("posts.discard")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* //-------end-confirm-discard----// */}
    </>
  );
}
