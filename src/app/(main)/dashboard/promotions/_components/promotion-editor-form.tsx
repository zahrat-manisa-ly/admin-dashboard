"use client";

import { useEffect, useRef, useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { promotionsApi } from "@/lib/api/services/promotions";
import type { Promotion, PromotionStatus, PromotionWrite } from "@/lib/api/types/promotions";
import { notify } from "@/lib/notify";
import { promotionKeys } from "@/lib/query/keys";

import { ChoiceField } from "./promotion-fields";
import {
  isActivationLocked,
  type PromotionField,
  type PromotionForm,
  readPromotionForm,
  toPromotionForm,
} from "./promotion-form";
import { statusLabels } from "./promotion-labels";
import {
  AudienceStep,
  KindStep,
  LimitsStep,
  PercentageNotice,
  type PromotionStep,
  type StepProps,
  stepFields,
  stepsFor,
  stepTitles,
  ValueStep,
} from "./promotion-steps";
import { PromotionSummary } from "./promotion-summary";

//--------promotion-editor-form----//
/** Creating walks through every step. Editing starts at the summary, and each part is opened from there. */
export function PromotionEditorForm({
  promotion,
  onDirtyChange,
  onBusyChange,
  onCancel,
  onSaved,
}: {
  promotion: Promotion | null;
  onDirtyChange: (dirty: boolean) => void;
  onBusyChange: (busy: boolean) => void;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  // Fixed for the life of the form, so a background refresh cannot change what the edits are compared with.
  const [original] = useState(promotion);
  const [initialForm] = useState(() => toPromotionForm(promotion));
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState<PromotionStep>(original ? "review" : "kind");
  // Set when a part was opened from the summary, so finishing it goes straight back.
  const [returnToReview, setReturnToReview] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shownStepRef = useRef(step);

  const { errors } = readPromotionForm(form, original);
  // The status is chosen on the summary itself, so a problem with it must not hide the summary.
  const summary = readPromotionForm({ ...form, status: "draft" }, original).input;
  const activationLocked = isActivationLocked(form, original);
  const dirty = JSON.stringify(form) !== JSON.stringify(initialForm);
  const steps = stepsFor(form.kind);
  const stepIndex = steps.indexOf(step);

  //--------step-focus----//
  useEffect(() => {
    if (shownStepRef.current === step) return;
    shownStepRef.current = step;
    headingRef.current?.focus();
  }, [step]);
  //-------end-step-focus----//

  function update(changes: Partial<PromotionForm>) {
    const next = { ...form, ...changes };
    setForm(next);
    onDirtyChange(JSON.stringify(next) !== JSON.stringify(initialForm));
  }

  function errorOf(field: PromotionField) {
    const key = showErrors ? errors[field] : undefined;
    return key ? t(`promotions.${key}`) : undefined;
  }

  //--------navigation----//
  function goTo(next: PromotionStep) {
    setStep(next);
    setShowErrors(false);
  }

  function openFromSummary(next: PromotionStep) {
    setReturnToReview(true);
    goTo(next);
  }

  function goNext() {
    if (stepFields[step].some((field) => errors[field])) {
      setShowErrors(true);
      return;
    }
    // Switching to a coupon from the summary still needs a code, which is asked for in the next step.
    const incomplete = steps.find((item) => item !== "review" && stepFields[item].some((field) => errors[field]));
    if (returnToReview) {
      goTo(incomplete ?? "review");
      if (!incomplete) setReturnToReview(false);
      return;
    }
    goTo(steps[stepIndex + 1]);
  }
  //-------end-navigation----//

  //--------save----//
  const saveMutation = useMutation({
    mutationFn: (payload: PromotionWrite) =>
      original ? promotionsApi.replace(original.id, payload) : promotionsApi.create(payload),
    onMutate: () => onBusyChange(true),
    onSuccess: () => {
      notify.success(t(original ? "promotions.updateSuccess" : "promotions.createSuccess"));
      void queryClient.invalidateQueries({ queryKey: promotionKeys.all });
      onSaved();
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
    onSettled: () => onBusyChange(false),
  });
  const busy = saveMutation.isPending;
  const savingStatus = busy ? saveMutation.variables.status : null;

  function save(status: PromotionStatus) {
    const { input } = readPromotionForm({ ...form, status }, original);
    if (input) {
      if (!busy) saveMutation.mutate(input);
    } else setShowErrors(true);
  }
  //-------end-save----//

  const stepProps: StepProps = { form, original, update, errorOf };

  return (
    <form
      className="flex min-w-0 flex-col gap-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (step !== "review") goNext();
      }}
    >
      {/* //--------step-header----// */}
      <div className="flex flex-col gap-2">
        {original ? null : (
          <>
            <p className="text-muted-foreground text-xs">
              {t("promotions.stepOf", {
                step: formatNumber(stepIndex + 1),
                total: formatNumber(steps.length),
              })}
            </p>
            <Progress className="rtl:rotate-180" value={((stepIndex + 1) / steps.length) * 100} aria-hidden="true" />
          </>
        )}
        <h3 ref={headingRef} tabIndex={-1} className="font-medium text-base outline-none">
          {t(stepTitles[step])}
        </h3>
      </div>
      {/* //-------end-step-header----// */}

      {/* //--------step-content----// */}
      {step === "kind" ? <KindStep {...stepProps} /> : null}
      {step === "value" ? <ValueStep {...stepProps} /> : null}
      {step === "audience" ? (
        <AudienceStep
          {...stepProps}
          labels={labels}
          onLabel={(id, label) => setLabels((current) => ({ ...current, [id]: label }))}
        />
      ) : null}
      {step === "limits" ? <LimitsStep {...stepProps} /> : null}
      {step === "review" ? (
        <>
          {original ? (
            <ChoiceField
              label={t("promotions.status")}
              value={form.status}
              labels={statusLabels}
              error={errorOf("status")}
              disabled={busy}
              disabledOption={activationLocked ? "active" : undefined}
              onChange={(status) => update({ status })}
            />
          ) : null}
          {summary ? (
            <PromotionSummary input={summary} labels={labels} disabled={busy} onEdit={openFromSummary} />
          ) : null}
          {activationLocked ? <PercentageNotice /> : null}
        </>
      ) : null}
      {/* //-------end-step-content----// */}

      {/* //--------actions----// */}
      {/* The keys stop React from reusing one button for another action in the middle of a click. */}
      <DialogFooter>
        {step === "kind" || step === "review" || returnToReview ? null : (
          <Button
            key="back"
            type="button"
            variant="outline"
            className="sm:me-auto"
            onClick={() => goTo(steps[stepIndex - 1])}
          >
            {t("promotions.previous")}
          </Button>
        )}
        {step === "review" && !original ? (
          <Button
            key="review-back"
            type="button"
            variant="outline"
            className="sm:me-auto"
            disabled={busy}
            onClick={() => goTo("limits")}
          >
            {t("promotions.previous")}
          </Button>
        ) : null}
        {step === "kind" || (step === "review" && original) ? (
          <Button key="cancel" type="button" variant="outline" disabled={busy} onClick={onCancel}>
            {t("promotions.cancel")}
          </Button>
        ) : null}
        {step !== "review" ? (
          <Button key="next" type="submit">
            {t(returnToReview ? "promotions.done" : "promotions.next")}
          </Button>
        ) : null}
        {step === "review" && original ? (
          <Button key="save" type="button" disabled={busy || !dirty} onClick={() => save(form.status)}>
            {busy ? <Spinner data-icon="inline-start" /> : null}
            {t("promotions.save")}
          </Button>
        ) : null}
        {step === "review" && !original ? (
          <>
            <Button key="draft" type="button" variant="outline" disabled={busy} onClick={() => save("draft")}>
              {savingStatus === "draft" ? <Spinner data-icon="inline-start" /> : null}
              {t("promotions.saveDraft")}
            </Button>
            <Button key="activate" type="button" disabled={busy || activationLocked} onClick={() => save("active")}>
              {savingStatus === "active" ? <Spinner data-icon="inline-start" /> : null}
              {t("promotions.saveActive")}
            </Button>
          </>
        ) : null}
      </DialogFooter>
      {/* //-------end-actions----// */}
    </form>
  );
}
//-------end-promotion-editor-form----//
