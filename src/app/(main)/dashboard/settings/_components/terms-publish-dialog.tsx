"use client";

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
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { termsApi } from "@/lib/api/services/terms";
import type { TermsVersion } from "@/lib/api/types/terms";
import { notify } from "@/lib/notify";
import { termsKeys } from "@/lib/query/keys";

//--------terms-publish-dialog----//
export function TermsPublishDialog({ terms, onClose }: { terms: TermsVersion; onClose: () => void }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  //--------publish----//
  const publishMutation = useMutation({
    mutationFn: () => termsApi.publish(terms.id),
    onSuccess: () => {
      notify.success(t("settings.termsPublished"));
      onClose();
      void queryClient.invalidateQueries({ queryKey: termsKeys.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-publish----//

  const busy = publishMutation.isPending;

  return (
    <AlertDialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">
            {t("settings.termsPublishTitle", { version: terms.version })}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("settings.termsPublishDescription")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{t("settings.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(event) => {
              event.preventDefault();
              publishMutation.mutate();
            }}
          >
            {busy ? <Spinner data-icon="inline-start" /> : null}
            {t("settings.termsPublish")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
//-------end-terms-publish-dialog----//
