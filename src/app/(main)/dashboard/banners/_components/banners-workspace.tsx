"use client";

import { useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { ImageIcon, PlusIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { bannersApi } from "@/lib/api/services/banners";
import type { BannerImage } from "@/lib/api/types/banners";
import { bannerKeys } from "@/lib/query/keys";

import { BannerCard } from "./banner-card";
import { BannerUploadDialog } from "./banner-upload-dialog";

//--------signed-url-refresh----//
// Banner URLs are permanent when `expires_in` is null. If any URL is signed, refresh the list before the earliest one expires.
const defaultStaleMs = 5 * 60 * 1000;
const minimumRefreshMs = 30 * 1000;

function refreshInterval(banners: BannerImage[] | undefined): number | false {
  const lifetimes = (banners ?? []).flatMap((banner) =>
    typeof banner.expires_in === "number" && banner.expires_in > 0 ? [banner.expires_in] : [],
  );
  if (!lifetimes.length) return false;
  return Math.max(minimumRefreshMs, Math.min(...lifetimes) * 1000 * 0.8);
}
//-------end-signed-url-refresh----//

export function BannersWorkspace() {
  const { t, formatNumber } = useI18n();
  const [uploadOpen, setUploadOpen] = useState(false);

  //--------list----//
  const listQuery = useQuery({
    queryKey: bannerKeys.list,
    queryFn: ({ signal }) => bannersApi.list(signal),
    select: (banners) => [...banners].sort((a, b) => a.priority - b.priority),
    staleTime: (query) => refreshInterval(query.state.data) || defaultStaleMs,
    refetchInterval: (query) => refreshInterval(query.state.data),
  });
  //-------end-list----//

  const banners = listQuery.data ?? [];
  const nextPriority = banners.length ? Math.max(...banners.map((banner) => banner.priority)) + 1 : 1;

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 font-semibold text-2xl tracking-tight">
            {t("banners.title")}
            {banners.length > 0 ? (
              <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                {t("banners.totalCount", { count: formatNumber(banners.length) })}
              </Badge>
            ) : null}
          </h1>
          <p className="text-muted-foreground text-sm">{t("banners.summary")}</p>
        </div>
        <Button className="self-start sm:self-auto" onClick={() => setUploadOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          {t("banners.add")}
        </Button>
      </div>
      {/* //-------end-header----// */}

      {/* //--------content----// */}
      <div aria-busy={listQuery.isFetching}>
        {listQuery.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="aspect-[16/9] w-full rounded-xl" />
            ))}
          </div>
        ) : null}

        {listQuery.data && banners.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ImageIcon />
              </EmptyMedia>
              <EmptyTitle>{t("banners.emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("banners.emptyDescription")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button onClick={() => setUploadOpen(true)}>
                <PlusIcon data-icon="inline-start" />
                {t("banners.add")}
              </Button>
            </EmptyContent>
          </Empty>
        ) : null}

        {banners.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {banners.map((banner, index) => (
              <li key={banner.id}>
                <BannerCard banner={banner} position={index + 1} onImageError={() => void listQuery.refetch()} />
              </li>
            ))}
          </ul>
        ) : null}

        {!listQuery.isPending && !listQuery.data ? (
          <AccessError error={listQuery.error} retry={() => void listQuery.refetch()} busy={listQuery.isFetching} />
        ) : null}
      </div>
      {/* //-------end-content----// */}

      <BannerUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} defaultPriority={nextPriority} />
    </div>
  );
}
