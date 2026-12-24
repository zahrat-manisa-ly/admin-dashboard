"use client";

import { useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { ExternalLinkIcon, FileTextIcon, ImageOffIcon, RefreshCwIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import type { KycDocumentType } from "@/lib/api/types/kyc";
import { kycDocumentQueryOptions } from "@/lib/query/kyc";

const documentLabels: Record<KycDocumentType, string> = {
  passport: "kyc.passport",
  selfie: "kyc.selfie",
};

//--------kyc-document----//
export function KycDocument({ reviewId, document }: { reviewId: string; document: KycDocumentType }) {
  const { t } = useI18n();
  const [broken, setBroken] = useState(false);
  const documentQuery = useQuery(kycDocumentQueryOptions(reviewId, document));
  const file = documentQuery.data;
  const label = t(documentLabels[document]);
  const isPdf = file?.content_type.toLowerCase().startsWith("application/pdf") ?? false;

  //--------reload----//
  async function reload() {
    await documentQuery.refetch();
    setBroken(false);
  }
  //-------end-reload----//

  return (
    <section className="flex min-w-0 flex-col gap-2" aria-label={label} aria-busy={documentQuery.isPending}>
      {/* //--------document-header----// */}
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h3 className="font-medium text-sm">{label}</h3>
        {file ? (
          <Button variant="ghost" size="sm" asChild>
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("kyc.openDocument", { document: label })}
            >
              <ExternalLinkIcon data-icon="inline-start" />
              {t("kyc.openFull")}
            </a>
          </Button>
        ) : null}
      </div>
      {/* //-------end-document-header----// */}

      {/* //--------document-preview----// */}
      {documentQuery.isPending ? <Skeleton className="aspect-[4/3] w-full" /> : null}

      {file ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted">
          {isPdf || broken ? (
            <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground text-sm">
              {isPdf ? <FileTextIcon className="size-6" /> : <ImageOffIcon className="size-6" />}
              {isPdf ? t("kyc.pdfDocument") : t("kyc.imageUnavailable")}
              {broken ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={documentQuery.isFetching}
                  aria-label={t("kyc.reloadDocument", { document: label })}
                  onClick={() => void reload()}
                >
                  {documentQuery.isFetching ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <RefreshCwIcon data-icon="inline-start" />
                  )}
                  {t("kyc.reload")}
                </Button>
              ) : null}
            </div>
          ) : (
            // Identity documents must not be copied into the next/image cache.
            // biome-ignore lint/performance/noImgElement: private, signed storage URLs change on every refresh.
            <img
              src={file.url}
              alt={label}
              className="absolute inset-0 size-full object-contain"
              referrerPolicy="no-referrer"
              onError={() => setBroken(true)}
            />
          )}
        </div>
      ) : null}

      {!documentQuery.isPending && !file ? (
        <AccessError
          error={documentQuery.error}
          retry={() => void documentQuery.refetch()}
          busy={documentQuery.isFetching}
        />
      ) : null}
      {/* //-------end-document-preview----// */}
    </section>
  );
}
//-------end-kyc-document----//
