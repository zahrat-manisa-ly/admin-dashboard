"use client";

import { type ReactNode, useId } from "react";

import { InfoIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useI18n } from "@/i18n/language-provider";
import type { Promotion, PromotionKind } from "@/lib/api/types/promotions";

import { CustomerPicker, GroupPicker } from "./audience-pickers";
import { ChoiceField, TextField } from "./promotion-fields";
import {
  canDependOnCustomer,
  changeValueType,
  isActivationLocked,
  maxNameLength,
  type PromotionField,
  type PromotionForm,
} from "./promotion-form";
import { combinationLabels, valueTypeLabels } from "./promotion-labels";

//--------step-list----//
export type PromotionStep = "kind" | "value" | "audience" | "limits" | "review";

const allSteps: readonly PromotionStep[] = ["kind", "value", "audience", "limits", "review"];

/** A discount cannot depend on the customer, so it has no audience step. */
export function stepsFor(kind: PromotionKind): readonly PromotionStep[] {
  return canDependOnCustomer(kind) ? allSteps : allSteps.filter((step) => step !== "audience");
}

export const stepTitles: Record<PromotionStep, string> = {
  kind: "promotions.stepKind",
  value: "promotions.stepValue",
  audience: "promotions.stepAudience",
  limits: "promotions.stepLimits",
  review: "promotions.stepReview",
};

/** The fields checked before leaving each step. */
export const stepFields: Record<PromotionStep, readonly PromotionField[]> = {
  kind: [],
  value: ["name", "value", "code"],
  audience: ["audience"],
  limits: ["startsAt", "endsAt", "minimum", "maximumDiscount", "totalLimit", "perCustomerLimit"],
  review: ["status"],
};

export interface StepProps {
  form: PromotionForm;
  original: Promotion | null;
  update: (changes: Partial<PromotionForm>) => void;
  errorOf: (field: PromotionField) => string | undefined;
}
//-------end-step-list----//

//--------option-cards----//
function OptionCards({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; title: string; description: string }>;
  onChange: (value: string) => void;
}) {
  const { direction } = useI18n();
  const id = useId();

  return (
    <RadioGroup dir={direction} aria-label={label} value={value} onValueChange={onChange} className="gap-3">
      {options.map((option) => (
        <FieldLabel key={option.value} htmlFor={`${id}-${option.value}`} className="cursor-pointer">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{option.title}</FieldTitle>
              <FieldDescription className="text-start">{option.description}</FieldDescription>
            </FieldContent>
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  );
}
//-------end-option-cards----//

//--------percentage-notice----//
export function PercentageNotice() {
  const { t } = useI18n();

  return (
    <Alert className="text-start">
      <InfoIcon />
      <AlertTitle>{t("promotions.percentageLockedTitle")}</AlertTitle>
      <AlertDescription>{t("promotions.percentageLockedDescription")}</AlertDescription>
    </Alert>
  );
}
//-------end-percentage-notice----//

//--------kind-step----//
export function KindStep({ form, update }: StepProps) {
  const { t } = useI18n();

  return (
    <OptionCards
      label={t("promotions.kind")}
      value={form.kind}
      options={[
        { value: "discount", title: t("promotions.kindDiscount"), description: t("promotions.kindDiscountHint") },
        { value: "coupon", title: t("promotions.kindCoupon"), description: t("promotions.kindCouponHint") },
      ]}
      onChange={(value) => update({ kind: value === "coupon" ? "coupon" : "discount" })}
    />
  );
}
//-------end-kind-step----//

//--------value-step----//
export function ValueStep({ form, original, update, errorOf }: StepProps) {
  const { t } = useI18n();
  const fixed = form.valueType === "fixed";

  return (
    <FieldGroup className="gap-4">
      <TextField
        label={t("promotions.name")}
        dir="auto"
        maxLength={maxNameLength}
        value={form.name}
        error={errorOf("name")}
        onChange={(name) => update({ name })}
      />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <ChoiceField
          label={t("promotions.valueType")}
          value={form.valueType}
          labels={valueTypeLabels}
          onChange={(valueType) => update(changeValueType(form, valueType, original))}
        />
        <TextField
          label={t("promotions.value")}
          dir="ltr"
          inputMode={fixed ? "decimal" : "numeric"}
          suffix={fixed ? t("promotions.dinar") : undefined}
          value={form.value}
          error={errorOf("value")}
          onChange={(value) => update({ value })}
        />
      </div>
      {form.kind === "coupon" ? (
        <TextField
          label={t("promotions.code")}
          dir="ltr"
          value={form.code}
          error={errorOf("code")}
          onChange={(code) => update({ code })}
        />
      ) : null}
      {isActivationLocked(form, original) ? <PercentageNotice /> : null}
    </FieldGroup>
  );
}
//-------end-value-step----//

//--------audience-step----//
export function AudienceStep({
  form,
  update,
  errorOf,
  labels,
  onLabel,
}: StepProps & { labels: Record<string, string>; onLabel: (id: string, label: string) => void }) {
  const { t } = useI18n();
  const error = errorOf("audience");

  return (
    <FieldGroup className="gap-4">
      <OptionCards
        label={t("promotions.stepAudience")}
        value={form.targeted ? "targeted" : "open"}
        options={[
          { value: "open", title: t("promotions.audienceOpen"), description: t("promotions.audienceOpenHint") },
          {
            value: "targeted",
            title: t("promotions.audienceTargeted"),
            description: t("promotions.audienceTargetedHint"),
          },
        ]}
        onChange={(value) => update({ targeted: value === "targeted" })}
      />
      {error ? <FieldError>{error}</FieldError> : null}
      {form.targeted ? (
        <>
          <GroupPicker
            selected={form.groupIds}
            labels={labels}
            onLabel={onLabel}
            onChange={(groupIds) => update({ groupIds })}
          />
          <CustomerPicker
            selected={form.customerIds}
            labels={labels}
            onLabel={onLabel}
            onChange={(customerIds) => update({ customerIds })}
          />
        </>
      ) : null}
    </FieldGroup>
  );
}
//-------end-audience-step----//

//--------limits-step----//
function StepSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h4 className="font-medium text-sm">{title}</h4>
      {children}
    </section>
  );
}

export function LimitsStep({ form, original, update, errorOf }: StepProps) {
  const { t } = useI18n();
  const dinar = t("promotions.dinar");
  // A fixed amount is its own maximum, so this box shows only for a percentage or when it is already set.
  const showMaximum =
    form.valueType === "percentage" || Boolean(form.maximumDiscount) || original?.maximum_discount_minor != null;

  return (
    <div className="flex flex-col gap-6">
      <FieldDescription className="text-start">{t("promotions.limitsHint")}</FieldDescription>

      <StepSection title={t("promotions.sectionSchedule")}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <TextField
            label={t("promotions.startsAt")}
            type="datetime-local"
            value={form.startsAt}
            error={errorOf("startsAt")}
            onChange={(startsAt) => update({ startsAt })}
          />
          <TextField
            label={t("promotions.endsAt")}
            type="datetime-local"
            value={form.endsAt}
            error={errorOf("endsAt")}
            onChange={(endsAt) => update({ endsAt })}
          />
        </div>
      </StepSection>

      <StepSection title={t("promotions.sectionConditions")}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <TextField
            label={t("promotions.minimum")}
            inputMode="decimal"
            suffix={dinar}
            value={form.minimum}
            error={errorOf("minimum")}
            onChange={(minimum) => update({ minimum })}
          />
          {showMaximum ? (
            <TextField
              label={t("promotions.maximumDiscount")}
              inputMode="decimal"
              suffix={dinar}
              value={form.maximumDiscount}
              error={errorOf("maximumDiscount")}
              onChange={(maximumDiscount) => update({ maximumDiscount })}
            />
          ) : null}
          <TextField
            label={t("promotions.totalLimit")}
            dir="ltr"
            inputMode="numeric"
            value={form.totalLimit}
            error={errorOf("totalLimit")}
            onChange={(totalLimit) => update({ totalLimit })}
          />
          {canDependOnCustomer(form.kind) ? (
            <TextField
              label={t("promotions.perCustomerLimit")}
              dir="ltr"
              inputMode="numeric"
              value={form.perCustomerLimit}
              error={errorOf("perCustomerLimit")}
              onChange={(perCustomerLimit) => update({ perCustomerLimit })}
            />
          ) : null}
          <ChoiceField
            label={t("promotions.combination")}
            value={form.combination}
            labels={combinationLabels}
            onChange={(combination) => update({ combination })}
          />
        </div>
      </StepSection>
    </div>
  );
}
//-------end-limits-step----//
