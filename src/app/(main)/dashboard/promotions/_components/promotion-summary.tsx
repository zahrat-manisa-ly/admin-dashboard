"use client";

import type { ReactNode } from "react";

import { InfoIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import type { PromotionWrite } from "@/lib/api/types/promotions";

import { useGroupName } from "./audience-pickers";
import { canDependOnCustomer } from "./promotion-form";
import { combinationLabels, kindLabels, usePromotionFormat } from "./promotion-labels";
import { type PromotionStep, stepTitles } from "./promotion-steps";

//--------summary-parts----//
function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-end font-medium">{children}</dd>
    </div>
  );
}

function SummarySection({
  step,
  disabled,
  onEdit,
  children,
}: {
  step: PromotionStep;
  disabled: boolean;
  onEdit: (step: PromotionStep) => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const title = t(stepTitles[step]);

  return (
    <section className="flex flex-col gap-2 py-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-medium text-sm">{title}</h4>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={disabled}
          aria-label={t("promotions.editLabel", { name: title })}
          onClick={() => onEdit(step)}
        >
          {t("promotions.edit")}
        </Button>
      </div>
      <dl className="flex flex-col gap-1.5 text-sm">{children}</dl>
    </section>
  );
}
//-------end-summary-parts----//

//--------promotion-summary----//
export function PromotionSummary({
  input,
  labels,
  disabled,
  onEdit,
}: {
  input: PromotionWrite;
  labels: Record<string, string>;
  disabled: boolean;
  onEdit: (step: PromotionStep) => void;
}) {
  const { t, formatNumber, formatDateTime } = useI18n();
  const { formatMinor, formatValue } = usePromotionFormat();
  const groupName = useGroupName(input.group_ids);
  const sectionProps = { disabled, onEdit };
  const hasAudience = canDependOnCustomer(input.kind);
  const untargeted = hasAudience && input.customer_ids.length + input.group_ids.length === 0;
  const customerNames = input.customer_ids.flatMap((id) => labels[id] ?? []);
  const separator = t("promotions.listSeparator");
  const limited =
    input.starts_at !== null ||
    input.ends_at !== null ||
    input.minimum_minor > 0 ||
    input.maximum_discount_minor !== null ||
    input.total_limit !== null ||
    input.per_customer_limit !== null;

  return (
    <div className="flex flex-col gap-3">
      <div className="divide-y rounded-lg border px-4">
        <SummarySection step="kind" {...sectionProps}>
          <SummaryRow label={t("promotions.kind")}>{t(kindLabels[input.kind])}</SummaryRow>
        </SummarySection>

        <SummarySection step="value" {...sectionProps}>
          <SummaryRow label={t("promotions.name")}>
            <bdi>{input.name}</bdi>
          </SummaryRow>
          <SummaryRow label={t("promotions.value")}>{formatValue(input)}</SummaryRow>
          {input.kind === "coupon" ? (
            <SummaryRow label={t("promotions.code")}>
              <span dir="ltr" className="break-all font-mono">
                {input.code}
              </span>
            </SummaryRow>
          ) : null}
        </SummarySection>

        {hasAudience ? (
          <SummarySection step="audience" {...sectionProps}>
            {untargeted ? (
              <SummaryRow label={t("promotions.customers")}>{t("promotions.audienceOpen")}</SummaryRow>
            ) : null}
            {input.group_ids.length > 0 ? (
              <SummaryRow label={t("promotions.groups")}>
                {input.group_ids.map((id) => labels[id] ?? groupName(id)).join(separator)}
              </SummaryRow>
            ) : null}
            {input.customer_ids.length > 0 ? (
              <SummaryRow label={t("promotions.customers")}>
                {/* Saved customers come back as ids, so the count stands in when a name is missing. */}
                {customerNames.length === input.customer_ids.length && customerNames.length <= 5
                  ? customerNames.join(separator)
                  : formatNumber(input.customer_ids.length)}
              </SummaryRow>
            ) : null}
          </SummarySection>
        ) : null}

        <SummarySection step="limits" {...sectionProps}>
          {input.starts_at ? (
            <SummaryRow label={t("promotions.startsAt")}>{formatDateTime(input.starts_at)}</SummaryRow>
          ) : null}
          {input.ends_at ? (
            <SummaryRow label={t("promotions.endsAt")}>{formatDateTime(input.ends_at)}</SummaryRow>
          ) : null}
          {input.minimum_minor > 0 ? (
            <SummaryRow label={t("promotions.minimum")}>{formatMinor(input.minimum_minor)}</SummaryRow>
          ) : null}
          {input.maximum_discount_minor !== null ? (
            <SummaryRow label={t("promotions.maximumDiscount")}>{formatMinor(input.maximum_discount_minor)}</SummaryRow>
          ) : null}
          {input.total_limit !== null ? (
            <SummaryRow label={t("promotions.totalLimit")}>{formatNumber(input.total_limit)}</SummaryRow>
          ) : null}
          {input.per_customer_limit !== null ? (
            <SummaryRow label={t("promotions.perCustomerLimit")}>{formatNumber(input.per_customer_limit)}</SummaryRow>
          ) : null}
          {limited ? null : <SummaryRow label={t("promotions.stepLimits")}>{t("promotions.noLimit")}</SummaryRow>}
          <SummaryRow label={t("promotions.combination")}>{t(combinationLabels[input.combination])}</SummaryRow>
        </SummarySection>
      </div>

      {untargeted ? (
        <Alert className="text-start">
          <InfoIcon />
          <AlertTitle>{t("promotions.untargetedTitle")}</AlertTitle>
          <AlertDescription>{t("promotions.untargetedDescription")}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
//-------end-promotion-summary----//
