"use client";

import Link from "next/link";

import { CopyIcon, EyeIcon, SendIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { TermsVersion } from "@/lib/api/types/terms";

//--------terms-row----//
export function TermsRow({
  terms,
  onView,
  onPublish,
}: {
  terms: TermsVersion;
  onView: () => void;
  onPublish: () => void;
}) {
  const { t, formatNumber } = useI18n();

  return (
    <article className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 break-words font-medium text-sm">
            {t("settings.termsVersion")} <bdi>{terms.version}</bdi>
          </h3>
          {terms.is_current ? <Badge>{t("settings.termsCurrent")}</Badge> : null}
        </div>
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground text-sm">
          <span>{t("settings.termsSectionCount", { count: formatNumber(terms.content.length) })}</span>
          <TermsDate terms={terms} />
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1">
        <Button variant="outline" size="sm" onClick={onView}>
          <EyeIcon data-icon="inline-start" />
          {t("settings.termsView")}
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/settings/terms/new?from=${encodeURIComponent(terms.id)}`}>
            <CopyIcon data-icon="inline-start" />
            {t("settings.termsCopy")}
          </Link>
        </Button>
        {terms.is_current ? null : (
          <Button size="sm" onClick={onPublish}>
            <SendIcon data-icon="inline-start" />
            {t("settings.termsPublish")}
          </Button>
        )}
      </div>
    </article>
  );
}
//-------end-terms-row----//

//--------terms-date----//
/** The API fills `published_at` for every version, so only the current one is described as published. */
export function TermsDate({ terms }: { terms: TermsVersion }) {
  const { t, formatDateTime } = useI18n();

  return (
    <span>
      {t(terms.is_current ? "settings.termsPublishedAt" : "settings.termsDate")}:{" "}
      <time dateTime={terms.published_at}>{formatDateTime(terms.published_at)}</time>
    </span>
  );
}
//-------end-terms-date----//
