"use client";

import { useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUpDownIcon, ImageOffIcon, Trash2Icon } from "lucide-react";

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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { bannersApi } from "@/lib/api/services/banners";
import type { BannerImage } from "@/lib/api/types/banners";
import { notify } from "@/lib/notify";
import { bannerKeys } from "@/lib/query/keys";

import { BannerPriorityDialog } from "./banner-priority-dialog";

export function BannerCard({
  banner,
  position,
  onImageError,
}: {
  banner: BannerImage;
  position: number;
  onImageError: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const broken = brokenUrl === banner.url;
  const retried = useRef(false);
  const alt = t("banners.imageAlt", { position: formatNumber(position) });

  //--------delete----//
  const deleteMutation = useMutation({
    mutationFn: () => bannersApi.remove(banner.id),
    onSuccess: () => {
      notify.success(t("banners.deleteSuccess"));
      setDeleteOpen(false);
      void queryClient.invalidateQueries({ queryKey: bannerKeys.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-delete----//

  //--------image-error----//
  // A broken or expired URL fails to load. Ask for fresh URLs once; show a placeholder if the new one fails too.
  function handleImageError() {
    if (!retried.current) {
      retried.current = true;
      onImageError();
      return;
    }
    setBrokenUrl(banner.url);
  }
  //-------end-image-error----//

  return (
    <Card className="gap-0 overflow-hidden py-0">
      {/* //--------preview----// */}
      <div className="relative aspect-[16/9] bg-muted">
        {broken ? (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground text-sm">
            <ImageOffIcon className="size-6" />
            {t("banners.imageUnavailable")}
          </div>
        ) : (
          // Signed, expiring URLs from storage: next/image would cache each new URL separately.
          // biome-ignore lint/performance/noImgElement: signed storage URLs change on every refresh.
          <img
            src={banner.url}
            alt={alt}
            className="absolute inset-0 size-full object-cover"
            loading="lazy"
            onLoad={() => {
              retried.current = false;
            }}
            onError={handleImageError}
          />
        )}
        <Badge className="absolute start-3 top-3 tabular-nums shadow-sm">
          {t("banners.position", { position: formatNumber(position) })}
        </Badge>
      </div>
      {/* //-------end-preview----// */}

      {/* //--------actions----// */}
      <CardFooter className="flex items-center justify-between gap-2 border-t p-3">
        <span className="text-muted-foreground text-sm">
          {t("banners.priorityValue", { priority: formatNumber(banner.priority) })}
        </span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={() => setPriorityOpen(true)}>
            <ArrowUpDownIcon data-icon="inline-start" />
            {t("banners.changePriority")}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive hover:text-destructive"
            aria-label={t("banners.delete")}
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2Icon />
          </Button>
        </div>
      </CardFooter>
      {/* //-------end-actions----// */}

      <BannerPriorityDialog banner={banner} open={priorityOpen} onOpenChange={setPriorityOpen} />

      {/* //--------confirm-delete----// */}
      <AlertDialog open={deleteOpen} onOpenChange={(open) => !deleteMutation.isPending && setDeleteOpen(open)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("banners.deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("banners.deleteDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>{t("banners.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                deleteMutation.mutate();
              }}
            >
              {deleteMutation.isPending ? <Spinner data-icon="inline-start" /> : null}
              {t("banners.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* //-------end-confirm-delete----// */}
    </Card>
  );
}
