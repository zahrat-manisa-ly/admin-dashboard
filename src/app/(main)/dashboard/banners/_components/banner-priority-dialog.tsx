"use client";

import { useEffect, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { bannersApi } from "@/lib/api/services/banners";
import type { BannerImage } from "@/lib/api/types/banners";
import { notify } from "@/lib/notify";
import { bannerKeys } from "@/lib/query/keys";

import { parsePriority } from "./banner-priority";

export function BannerPriorityDialog({
  banner,
  open,
  onOpenChange,
}: {
  banner: BannerImage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(String(banner.priority));
  const [submitted, setSubmitted] = useState(false);
  const priority = parsePriority(draft);

  useEffect(() => {
    if (open) {
      setDraft(String(banner.priority));
      setSubmitted(false);
    }
  }, [open, banner.priority]);

  //--------update-priority----//
  const updateMutation = useMutation({
    mutationFn: (next: number) => bannersApi.updatePriority(banner.id, { priority: next }),
    onSuccess: () => {
      notify.success(t("banners.priorityUpdated"));
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: bannerKeys.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-update-priority----//

  return (
    <Dialog open={open} onOpenChange={(next) => !updateMutation.isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-sm">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            if (priority === null) return;
            if (priority === banner.priority) {
              onOpenChange(false);
              return;
            }
            updateMutation.mutate(priority);
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("banners.changePriority")}</DialogTitle>
            <DialogDescription>{t("banners.priorityDescription")}</DialogDescription>
          </DialogHeader>
          <Field data-invalid={submitted && priority === null}>
            <FieldLabel htmlFor={`banner-priority-${banner.id}`}>{t("banners.priority")}</FieldLabel>
            <Input
              id={`banner-priority-${banner.id}`}
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={draft}
              aria-invalid={submitted && priority === null}
              onChange={(event) => setDraft(event.target.value)}
            />
            {submitted && priority === null ? (
              <FieldError>{t("banners.priorityInvalid")}</FieldError>
            ) : (
              <FieldDescription>{t("banners.priorityHint")}</FieldDescription>
            )}
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              {t("banners.cancel")}
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Spinner data-icon="inline-start" /> : null}
              {t("banners.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
