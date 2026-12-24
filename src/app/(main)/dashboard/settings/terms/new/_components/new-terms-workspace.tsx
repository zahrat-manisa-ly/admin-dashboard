"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeftIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { termsVersionQueryOptions } from "@/lib/query/terms";

import { TermsEditor } from "./terms-editor";
import { termsListPath } from "./terms-form";

//--------new-terms-workspace----//
export function NewTermsWorkspace({ sourceId }: { sourceId: string | null }) {
  const { t } = useI18n();

  //--------source-version----//
  const sourceQuery = useQuery(termsVersionQueryOptions(sourceId));
  const source = sourceQuery.data;
  //-------end-source-version----//

  if (!sourceId) return <TermsEditor key="blank" source={null} />;
  if (source) return <TermsEditor key={sourceId} source={source} />;

  return (
    <div className="flex flex-col gap-5">
      <Button asChild variant="ghost" size="sm" className="-ms-2 self-start">
        <Link href={termsListPath}>
          <ArrowLeftIcon data-icon="inline-start" className="rtl:rotate-180" />
          {t("settings.termsBack")}
        </Link>
      </Button>
      {sourceQuery.isPending ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : (
        <AccessError error={sourceQuery.error} retry={() => void sourceQuery.refetch()} busy={sourceQuery.isFetching} />
      )}
    </div>
  );
}
//-------end-new-terms-workspace----//
