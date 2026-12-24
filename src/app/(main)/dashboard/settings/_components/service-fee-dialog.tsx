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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage, normalizeApiError } from "@/lib/api/api-error";
import { walletFeesApi } from "@/lib/api/services/wallet-fees";
import type { FeeRounding, ServiceFee, UpdateServiceFeeRequest } from "@/lib/api/types/wallet-fees";
import { notify } from "@/lib/notify";
import { walletFeeKeys } from "@/lib/query/keys";

import {
  dinarDecimals,
  feeRoundings,
  formatScaled,
  maxBasisPoints,
  maxFixedMinor,
  parseScaled,
  percentDecimals,
} from "./fee-rules";

const roundingLabels: Record<FeeRounding, string> = {
  half_even: "settings.roundingHalfEven",
  half_up: "settings.roundingHalfUp",
  up: "settings.roundingUp",
  down: "settings.roundingDown",
};

//--------service-fee-dialog----//
export function ServiceFeeDialog({
  fee,
  version,
  title,
  onClose,
}: {
  fee: ServiceFee;
  version: number;
  title: string;
  onClose: () => void;
}) {
  const { t, direction } = useI18n();
  const queryClient = useQueryClient();
  const [percentText, setPercentText] = useState(formatScaled(fee.basis_points ?? 0, percentDecimals));
  const [fixedText, setFixedText] = useState(formatScaled(fee.fixed_minor ?? 0, dinarDecimals));
  const [rounding, setRounding] = useState<FeeRounding>(fee.rounding ?? "half_even");
  const [submitted, setSubmitted] = useState(false);

  // An empty box means no fee of that kind.
  const basisPoints = parseScaled(percentText.trim() || "0", percentDecimals, maxBasisPoints);
  const fixedMinor = parseScaled(fixedText.trim() || "0", dinarDecimals, maxFixedMinor);
  const percentInvalid = submitted && basisPoints === null;
  const fixedInvalid = submitted && fixedMinor === null;

  //--------save-fee----//
  const mutation = useMutation({
    mutationFn: (input: UpdateServiceFeeRequest) => walletFeesApi.update(fee.service, input),
    onSuccess: (saved) => {
      queryClient.setQueryData<ServiceFee[]>(walletFeeKeys.list, (current) =>
        current?.map((item) => (item.service === saved.service ? saved : item)),
      );
      void queryClient.invalidateQueries({ queryKey: walletFeeKeys.all });
      notify.success(t("settings.feeSaved"));
      onClose();
    },
    onError: (error) => {
      const normalized = normalizeApiError(error);
      // Someone else changed this fee first: load their version instead of overwriting it.
      if ("status" in normalized && normalized.status === 409) {
        void queryClient.invalidateQueries({ queryKey: walletFeeKeys.all });
        notify.error(t("settings.feeConflict"));
        onClose();
        return;
      }
      notify.error(getApiErrorMessage(error));
    },
  });

  function submit() {
    setSubmitted(true);
    if (basisPoints === null || fixedMinor === null) return;
    mutation.mutate({ expected_version: version, basis_points: basisPoints, fixed_minor: fixedMinor, rounding });
  }
  //-------end-save-fee----//

  const busy = mutation.isPending;
  const unchanged =
    basisPoints === (fee.basis_points ?? 0) && fixedMinor === (fee.fixed_minor ?? 0) && rounding === fee.rounding;

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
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
            <DialogTitle>{t("settings.feeEditTitle", { service: title })}</DialogTitle>
            <DialogDescription>{t("settings.feeEditDescription")}</DialogDescription>
          </DialogHeader>

          <FieldGroup>
            {/* //--------percentage----// */}
            <Field data-invalid={percentInvalid || undefined} data-disabled={busy || undefined}>
              <FieldLabel htmlFor="fee-percent">{t("settings.feePercent")}</FieldLabel>
              <InputGroup dir="ltr">
                <InputGroupInput
                  id="fee-percent"
                  inputMode="decimal"
                  autoComplete="off"
                  value={percentText}
                  disabled={busy}
                  aria-invalid={percentInvalid || undefined}
                  aria-describedby={percentInvalid ? "fee-percent-error" : undefined}
                  onChange={(event) => setPercentText(event.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>%</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {percentInvalid ? <FieldError id="fee-percent-error">{t("settings.feePercentError")}</FieldError> : null}
            </Field>
            {/* //-------end-percentage----// */}

            {/* //--------fixed-amount----// */}
            <Field data-invalid={fixedInvalid || undefined} data-disabled={busy || undefined}>
              <FieldLabel htmlFor="fee-fixed">{t("settings.feeFixed")}</FieldLabel>
              <InputGroup dir="ltr">
                <InputGroupInput
                  id="fee-fixed"
                  inputMode="decimal"
                  autoComplete="off"
                  value={fixedText}
                  disabled={busy}
                  aria-invalid={fixedInvalid || undefined}
                  aria-describedby={fixedInvalid ? "fee-fixed-error" : undefined}
                  onChange={(event) => setFixedText(event.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupText>{t("settings.dinar")}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              {fixedInvalid ? <FieldError id="fee-fixed-error">{t("settings.feeFixedError")}</FieldError> : null}
            </Field>
            {/* //-------end-fixed-amount----// */}

            {/* //--------rounding----// */}
            <Field data-disabled={busy || undefined}>
              <FieldLabel htmlFor="fee-rounding">{t("settings.feeRounding")}</FieldLabel>
              <Select
                dir={direction}
                value={rounding}
                disabled={busy}
                onValueChange={(value) => {
                  const next = feeRoundings.find((option) => option === value);
                  if (next) setRounding(next);
                }}
              >
                <SelectTrigger id="fee-rounding" className="w-full" aria-describedby="fee-rounding-hint">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectGroup>
                    {feeRoundings.map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(roundingLabels[option])}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription id="fee-rounding-hint" className="text-start">
                {t("settings.feeRoundingHint")}
              </FieldDescription>
            </Field>
            {/* //-------end-rounding----// */}
          </FieldGroup>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={busy}>
                {t("settings.cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={busy || unchanged}>
              {busy ? <Spinner data-icon="inline-start" /> : null}
              {t("settings.feeSave")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
//-------end-service-fee-dialog----//
