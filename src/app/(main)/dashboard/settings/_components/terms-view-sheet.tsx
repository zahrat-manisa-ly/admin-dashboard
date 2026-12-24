"use client";

import { useQuery } from "@tanstack/react-query";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { termsVersionQueryOptions } from "@/lib/query/terms";

import { TermsDate } from "./terms-row";

//--------terms-view-sheet----//
export function TermsViewSheet({ termsId, onClose }: { termsId: string | null; onClose: () => void }) {
  const { t, inlineEnd } = useI18n();
  const termsQuery = useQuery(termsVersionQueryOptions(termsId));
  const terms = termsQuery.data;

  return (
    <Sheet open={Boolean(termsId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={inlineEnd}
        className="overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        showCloseButton={false}
      >
        <SheetHeader className="border-b pe-12">
          <SheetTitle className="break-words">
            {t("settings.termsTitle")}
            {terms ? (
              <>
                {" "}
                <bdi>{terms.version}</bdi>
              </>
            ) : null}
          </SheetTitle>
          <SheetDescription className={terms ? undefined : "sr-only"}>
            {terms ? <TermsDate terms={terms} /> : t("settings.termsViewDescription")}
          </SheetDescription>
        </SheetHeader>
        <SheetCloseButton label={t("settings.close")} />
        <div className="px-4 pb-4" aria-busy={termsQuery.isFetching}>
          {termsQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {terms ? (
            <div className="flex flex-col gap-6">
              {terms.content.map((section, sectionIndex) => (
                <section key={`${sectionIndex}-${section.title}`} dir="auto" className="flex flex-col gap-2">
                  <h3 className="break-words font-medium">{section.title}</h3>
                  <ul className="flex list-disc flex-col gap-1.5 ps-5 text-sm">
                    {section.items.map((item, itemIndex) => (
                      <li key={`${itemIndex}-${item}`} className="whitespace-pre-line break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : null}
          {!termsQuery.isPending && !terms ? (
            <AccessError
              error={termsQuery.error}
              retry={() => void termsQuery.refetch()}
              busy={termsQuery.isFetching}
            />
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
//-------end-terms-view-sheet----//
