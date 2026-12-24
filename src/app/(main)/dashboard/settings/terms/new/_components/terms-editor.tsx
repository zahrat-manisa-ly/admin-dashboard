"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftIcon, PlusIcon } from "lucide-react";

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
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { termsApi } from "@/lib/api/services/terms";
import type { CreateTermsRequest, TermsVersion } from "@/lib/api/types/terms";
import { notify } from "@/lib/notify";
import { termsKeys } from "@/lib/query/keys";

import { draftFrom, maxVersionLength, newDraftSection, termsListPath, toTermsRequest } from "./terms-form";
import { TermsSectionFields } from "./terms-section-fields";

//--------terms-editor----//
/** Creates a version. The API cannot edit one, so `source` only fills the form with its text. */
export function TermsEditor({ source }: { source: TermsVersion | null }) {
  const { t } = useI18n();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [version, setVersion] = useState("");
  const [sections, setSections] = useState(() => draftFrom(source));
  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  //--------create----//
  const createMutation = useMutation({
    mutationFn: (input: CreateTermsRequest) => termsApi.create(input),
    onSuccess: () => {
      notify.success(t("settings.termsCreated"));
      setDirty(false);
      void queryClient.invalidateQueries({ queryKey: termsKeys.all });
      router.push(termsListPath);
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-create----//

  //--------unsaved-warning----//
  // Covers a reload or closing the browser tab. The back and cancel buttons ask in the page.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  //-------end-unsaved-warning----//

  // The form stays locked after a save, until the list opens.
  const busy = createMutation.isPending || createMutation.isSuccess;
  const versionMissing = submitted && !version.trim();
  const incomplete = submitted && !toTermsRequest(version, sections);

  function changeSections(next: typeof sections) {
    setSections(next);
    setDirty(true);
  }

  function leave() {
    if (dirty) setDiscardOpen(true);
    else router.push(termsListPath);
  }

  return (
    <form
      className="flex min-w-0 flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        const input = toTermsRequest(version, sections);
        if (input) createMutation.mutate(input);
      }}
    >
      {/* //--------header----// */}
      <div className="flex flex-col gap-3">
        <Button type="button" variant="ghost" size="sm" className="-ms-2 self-start" disabled={busy} onClick={leave}>
          <ArrowLeftIcon data-icon="inline-start" className="rtl:rotate-180" />
          {t("settings.termsBack")}
        </Button>
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-2xl tracking-tight">{t("settings.termsNewTitle")}</h1>
          <p className="break-words text-muted-foreground text-sm">
            {source
              ? t("settings.termsCopyDescription", { version: source.version })
              : t("settings.termsAddDescription")}
          </p>
        </div>
      </div>
      {/* //-------end-header----// */}

      <FieldGroup className="gap-4">
        {/* //--------version----// */}
        <Card>
          <CardContent>
            <Field data-invalid={versionMissing || undefined} data-disabled={busy || undefined}>
              <FieldLabel htmlFor="terms-version">{t("settings.termsVersionLabel")}</FieldLabel>
              <Input
                id="terms-version"
                dir="auto"
                autoComplete="off"
                className="max-w-sm"
                value={version}
                maxLength={maxVersionLength}
                disabled={busy}
                aria-invalid={versionMissing || undefined}
                aria-describedby={versionMissing ? "terms-version-error" : "terms-version-hint"}
                onChange={(event) => {
                  setVersion(event.target.value);
                  setDirty(true);
                }}
              />
              {versionMissing ? (
                <FieldError id="terms-version-error">{t("settings.termsVersionRequired")}</FieldError>
              ) : (
                <FieldDescription id="terms-version-hint" className="text-start">
                  {t("settings.termsVersionHint")}
                </FieldDescription>
              )}
            </Field>
          </CardContent>
        </Card>
        {/* //-------end-version----// */}

        {/* //--------sections----// */}
        {sections.map((section, index) => (
          <Card key={section.id}>
            <CardContent>
              <TermsSectionFields
                section={section}
                position={index + 1}
                submitted={submitted}
                disabled={busy}
                onChange={(next) =>
                  changeSections(sections.map((current) => (current.id === next.id ? next : current)))
                }
                onRemove={
                  sections.length > 1
                    ? () => changeSections(sections.filter((current) => current.id !== section.id))
                    : undefined
                }
              />
            </CardContent>
          </Card>
        ))}
        <Button
          type="button"
          variant="outline"
          className="self-start"
          disabled={busy}
          onClick={() => changeSections([...sections, newDraftSection()])}
        >
          <PlusIcon data-icon="inline-start" />
          {t("settings.termsAddSection")}
        </Button>
        {/* //-------end-sections----// */}
      </FieldGroup>

      {/* //--------actions----// */}
      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-end">
        {incomplete ? <FieldError className="sm:me-auto">{t("settings.termsIncomplete")}</FieldError> : null}
        <Button type="button" variant="outline" disabled={busy} onClick={leave}>
          {t("settings.cancel")}
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? <Spinner data-icon="inline-start" /> : null}
          {t("settings.termsCreate")}
        </Button>
      </div>
      {/* //-------end-actions----// */}

      {/* //--------confirm-discard----// */}
      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("settings.termsDiscardTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("settings.termsDiscardDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("settings.termsKeepEditing")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => router.push(termsListPath)}>
              {t("settings.termsDiscard")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* //-------end-confirm-discard----// */}
    </form>
  );
}
//-------end-terms-editor----//
