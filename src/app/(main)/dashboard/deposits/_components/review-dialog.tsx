"use client";

import { useState } from "react";

import { useMutation } from "@tanstack/react-query";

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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { notify } from "@/lib/notify";

export function ReviewDialog({
  open,
  mode,
  pending,
  onOpenChange,
  onApprove,
  onReject,
}: {
  open: boolean;
  mode: "approve" | "reject";
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (note: string) => Promise<void>;
  onReject: (reason: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [fieldError, setFieldError] = useState("");

  function resetForm() {
    setNote("");
    setReason("");
    setFieldError("");
  }

  //--------review-mutation----//
  const submitReview = useMutation({
    mutationFn: async () => {
      if (mode === "approve") {
        await onApprove(note.trim());
        return;
      }
      await onReject(reason.trim());
    },
    onSuccess: () => {
      notify.success(mode === "approve" ? t("deposits.approveSuccess") : t("deposits.rejectSuccess"));
      resetForm();
      onOpenChange(false);
    },
    onError: (error) => {
      notify.error(getApiErrorMessage(error));
    },
  });
  //-------end-review-mutation----//

  const busy = pending || submitReview.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) resetForm();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "approve" ? t("deposits.approveTitle") : t("deposits.rejectTitle")}</DialogTitle>
          <DialogDescription>
            {mode === "approve" ? t("deposits.approveDescription") : t("deposits.rejectDescription")}
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          {mode === "approve" ? (
            <Field>
              <FieldLabel htmlFor="cash-review-note">{t("deposits.note")}</FieldLabel>
              <Textarea
                id="cash-review-note"
                value={note}
                maxLength={500}
                disabled={busy}
                placeholder={t("deposits.notePlaceholder")}
                onChange={(event) => setNote(event.target.value)}
              />
            </Field>
          ) : (
            <Field data-invalid={fieldError ? true : undefined}>
              <FieldLabel htmlFor="cash-review-reason">{t("deposits.reason")}</FieldLabel>
              <Textarea
                id="cash-review-reason"
                value={reason}
                maxLength={500}
                disabled={busy}
                aria-invalid={fieldError ? true : undefined}
                placeholder={t("deposits.reasonPlaceholder")}
                onChange={(event) => setReason(event.target.value)}
              />
              {fieldError ? <FieldError>{fieldError}</FieldError> : null}
            </Field>
          )}
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>
              {t("deposits.cancel")}
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              if (mode === "reject" && !reason.trim()) {
                setFieldError(t("deposits.reasonRequired"));
                return;
              }
              setFieldError("");
              submitReview.mutate();
            }}
          >
            {busy ? <Spinner data-icon="inline-start" /> : null}
            {t("deposits.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
