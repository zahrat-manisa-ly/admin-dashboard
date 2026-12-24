"use client";

import { useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage, normalizeApiError } from "@/lib/api/api-error";
import { kycApi } from "@/lib/api/services/kyc";
import type { KycDecisionRequest } from "@/lib/api/types/kyc";
import { notify } from "@/lib/notify";
import { kycKeys, walletKeys } from "@/lib/query/keys";

const maxReasonLength = 500;

//--------kyc-decision-dialog----//
export function KycDecisionDialog({
  reviewId,
  action,
  onClose,
  onDecided,
}: {
  reviewId: string;
  action: KycDecisionRequest["action"];
  onClose: () => void;
  onDecided: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [reasonMissing, setReasonMissing] = useState(false);
  const rejecting = action === "reject";

  //--------decide----//
  const mutation = useMutation({
    mutationFn: (input: KycDecisionRequest) => kycApi.decide(reviewId, input),
    onSuccess: (_saved, input) => {
      notify.success(input.action === "approve" ? t("kyc.approveSuccess") : t("kyc.rejectSuccess"));
      void queryClient.invalidateQueries({ queryKey: kycKeys.lists.all });
      // The wallets screen shows whether each customer is verified.
      void queryClient.invalidateQueries({ queryKey: walletKeys.customers.all });
      onDecided();
    },
    onError: (error) => {
      notify.error(getApiErrorMessage(error));
      // Someone else may have decided this request already, so bring the list up to date.
      const normalized = normalizeApiError(error);
      if ("status" in normalized && (normalized.status === 404 || normalized.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: kycKeys.lists.all });
      }
    },
  });

  function submit() {
    if (!rejecting) {
      mutation.mutate({ action: "approve" });
      return;
    }
    const trimmed = reason.trim();
    if (!trimmed) {
      setReasonMissing(true);
      return;
    }
    mutation.mutate({ action: "reject", reason: trimmed });
  }
  //-------end-decide----//

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent showCloseButton={false}>
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <DialogHeader>
            <DialogTitle>{rejecting ? t("kyc.rejectTitle") : t("kyc.approveTitle")}</DialogTitle>
            <DialogDescription>
              {rejecting ? t("kyc.rejectDescription") : t("kyc.approveDescription")}
            </DialogDescription>
          </DialogHeader>

          {/* //--------reason----// */}
          {rejecting ? (
            <Field data-invalid={reasonMissing || undefined} data-disabled={mutation.isPending || undefined}>
              <FieldLabel htmlFor="kyc-reason">{t("kyc.reason")}</FieldLabel>
              <Textarea
                id="kyc-reason"
                dir="auto"
                value={reason}
                maxLength={maxReasonLength}
                required
                disabled={mutation.isPending}
                aria-invalid={reasonMissing || undefined}
                aria-describedby={reasonMissing ? "kyc-reason-error kyc-reason-count" : "kyc-reason-count"}
                placeholder={t("kyc.reasonPlaceholder")}
                onChange={(event) => {
                  setReason(event.target.value);
                  setReasonMissing(false);
                }}
              />
              {reasonMissing ? <FieldError id="kyc-reason-error">{t("kyc.reasonRequired")}</FieldError> : null}
              <FieldDescription id="kyc-reason-count" className="text-start">
                {t("kyc.reasonCount", { count: formatNumber(reason.length), max: formatNumber(maxReasonLength) })}
              </FieldDescription>
            </Field>
          ) : null}
          {/* //-------end-reason----// */}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={mutation.isPending}>
                {t("kyc.cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" variant={rejecting ? "destructive" : "default"} disabled={mutation.isPending}>
              {mutation.isPending ? <Spinner data-icon="inline-start" /> : null}
              {rejecting ? t("kyc.reject") : t("kyc.approve")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
//-------end-kyc-decision-dialog----//
