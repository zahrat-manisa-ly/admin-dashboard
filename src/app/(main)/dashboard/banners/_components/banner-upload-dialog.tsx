"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageUpIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { bannersApi } from "@/lib/api/services/banners";
import { notify } from "@/lib/notify";
import { bannerKeys } from "@/lib/query/keys";

import {
  acceptedImageTypes,
  isAcceptedImage,
  isBannerRatio,
  maxImageBytes,
  parsePriority,
  readImageSize,
} from "./banner-rules";

export function BannerUploadDialog({
  open,
  onOpenChange,
  defaultPriority,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPriority: number;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const fileInputId = useId();
  const priorityInputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [priorityDraft, setPriorityDraft] = useState(String(defaultPriority));
  const [submitted, setSubmitted] = useState(false);
  const [checking, setChecking] = useState(false);
  const pickToken = useRef(0);
  const priority = parsePriority(priorityDraft);
  const maxMb = formatNumber(maxImageBytes / 1024 / 1024);

  //--------reset----//
  useEffect(() => {
    if (open) {
      pickToken.current += 1;
      setChecking(false);
      setFile(null);
      setFileError(null);
      setPriorityDraft(String(defaultPriority));
      setSubmitted(false);
    }
  }, [open, defaultPriority]);
  //-------end-reset----//

  //--------preview----//
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  //-------end-preview----//

  //--------create----//
  const createMutation = useMutation({
    mutationFn: (input: { file: File; priority: number }) => bannersApi.create(input),
    onSuccess: () => {
      notify.success(t("banners.createSuccess"));
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: bannerKeys.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-create----//

  //--------pick-file----//
  async function pickFile(next: File | null) {
    const token = ++pickToken.current;
    setChecking(false);
    setFile(null);
    if (!next) return;
    if (!isAcceptedImage(next)) {
      setFileError(t("banners.fileTypeInvalid"));
      return;
    }
    if (next.size > maxImageBytes) {
      setFileError(t("banners.fileTooLarge", { size: maxMb }));
      return;
    }
    setFileError(null);
    setChecking(true);
    const size = await readImageSize(next);
    // Ignore the result if another file was picked or the dialog was reset meanwhile.
    if (token !== pickToken.current) return;
    setChecking(false);
    if (!size) {
      setFileError(t("banners.fileUnreadable"));
      return;
    }
    if (!isBannerRatio(size)) {
      setFileError(
        t("banners.fileRatioInvalid", { width: formatNumber(size.width), height: formatNumber(size.height) }),
      );
      return;
    }
    setFile(next);
  }
  //-------end-pick-file----//

  const missingFile = submitted && !file && !fileError && !checking;

  return (
    <Dialog open={open} onOpenChange={(next) => !createMutation.isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            if (checking || !file || priority === null) return;
            createMutation.mutate({ file, priority });
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("banners.addTitle")}</DialogTitle>
            <DialogDescription>{t("banners.addDescription")}</DialogDescription>
          </DialogHeader>

          <FieldGroup className="gap-4">
            {/* //--------file-field----// */}
            <Field data-invalid={Boolean(fileError) || missingFile}>
              <FieldLabel htmlFor={fileInputId}>{t("banners.image")}</FieldLabel>
              {previewUrl && file ? (
                <div className="relative overflow-hidden rounded-lg border bg-muted">
                  {/* biome-ignore lint/performance/noImgElement: local object URL preview before upload. */}
                  <img src={previewUrl} alt={file.name} className="aspect-[16/9] w-full object-cover" />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    className="absolute end-2 top-2"
                    aria-label={t("banners.removeImage")}
                    onClick={() => void pickFile(null)}
                  >
                    <XIcon />
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor={fileInputId}
                  className="flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/40 text-center text-muted-foreground text-sm transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-muted"
                >
                  {checking ? (
                    <>
                      <Spinner className="size-6" />
                      <span className="font-medium text-foreground">{t("banners.checkingImage")}</span>
                    </>
                  ) : (
                    <>
                      <ImageUpIcon className="size-6" />
                      <span className="font-medium text-foreground">{t("banners.chooseImage")}</span>
                      <span className="text-xs">{t("banners.imageRules", { size: maxMb })}</span>
                    </>
                  )}
                </label>
              )}
              <Input
                id={fileInputId}
                type="file"
                accept={acceptedImageTypes.join(",")}
                className="sr-only"
                aria-invalid={Boolean(fileError) || missingFile}
                onChange={(event) => {
                  void pickFile(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />
              {fileError ? <FieldError>{fileError}</FieldError> : null}
              {missingFile ? <FieldError>{t("banners.fileRequired")}</FieldError> : null}
            </Field>
            {/* //-------end-file-field----// */}

            {/* //--------priority-field----// */}
            <Field data-invalid={submitted && priority === null}>
              <FieldLabel htmlFor={priorityInputId}>{t("banners.priority")}</FieldLabel>
              <Input
                id={priorityInputId}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={priorityDraft}
                aria-invalid={submitted && priority === null}
                onChange={(event) => setPriorityDraft(event.target.value)}
              />
              {submitted && priority === null ? (
                <FieldError>{t("banners.priorityInvalid")}</FieldError>
              ) : (
                <FieldDescription>{t("banners.priorityHint")}</FieldDescription>
              )}
            </Field>
            {/* //-------end-priority-field----// */}
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              {t("banners.cancel")}
            </Button>
            <Button type="submit" disabled={createMutation.isPending || checking}>
              {createMutation.isPending ? <Spinner data-icon="inline-start" /> : null}
              {t("banners.upload")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
