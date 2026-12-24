"use client";

import { PlusIcon, Trash2Icon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/language-provider";

import { type DraftSection, newDraftItem } from "./terms-form";

//--------terms-section-fields----//
export function TermsSectionFields({
  section,
  position,
  submitted,
  disabled,
  onChange,
  onRemove,
}: {
  section: DraftSection;
  position: number;
  submitted: boolean;
  disabled: boolean;
  onChange: (section: DraftSection) => void;
  /** Left out for the only section, because the API needs at least one. */
  onRemove?: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const titleId = `terms-section-${section.id}`;
  const titleMissing = submitted && !section.title.trim();
  const number = formatNumber(position);

  return (
    <FieldSet className="relative min-w-0 gap-3">
      <FieldLegend variant="label" className="float-start mb-3">
        {t("settings.termsSection", { number })}
      </FieldLegend>
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute end-0 -top-1 text-destructive hover:text-destructive"
          aria-label={t("settings.termsRemoveSection", { number })}
          disabled={disabled}
          onClick={onRemove}
        >
          <Trash2Icon />
        </Button>
      ) : null}

      <FieldGroup className="gap-4">
        {/* //--------section-title----// */}
        <Field data-invalid={titleMissing || undefined} data-disabled={disabled || undefined}>
          <FieldLabel htmlFor={titleId}>{t("settings.termsSectionTitle")}</FieldLabel>
          <Input
            id={titleId}
            dir="auto"
            value={section.title}
            disabled={disabled}
            aria-invalid={titleMissing || undefined}
            aria-describedby={titleMissing ? `${titleId}-error` : undefined}
            onChange={(event) => onChange({ ...section, title: event.target.value })}
          />
          {titleMissing ? (
            <FieldError id={`${titleId}-error`}>{t("settings.termsSectionTitleRequired")}</FieldError>
          ) : null}
        </Field>
        {/* //-------end-section-title----// */}

        {/* //--------section-items----// */}
        {section.items.map((item, index) => {
          const itemId = `terms-item-${item.id}`;
          const itemMissing = submitted && !item.text.trim();
          const itemNumber = formatNumber(index + 1);
          return (
            <Field key={item.id} data-invalid={itemMissing || undefined} data-disabled={disabled || undefined}>
              <FieldLabel htmlFor={itemId}>{t("settings.termsItem", { number: itemNumber })}</FieldLabel>
              <div className="flex items-start gap-2">
                <Textarea
                  id={itemId}
                  dir="auto"
                  rows={2}
                  className="min-w-0 flex-1"
                  value={item.text}
                  disabled={disabled}
                  aria-invalid={itemMissing || undefined}
                  aria-describedby={itemMissing ? `${itemId}-error` : undefined}
                  onChange={(event) =>
                    onChange({
                      ...section,
                      items: section.items.map((current) =>
                        current.id === item.id ? { ...current, text: event.target.value } : current,
                      ),
                    })
                  }
                />
                {section.items.length > 1 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("settings.termsRemoveItem", { number: itemNumber, section: number })}
                    disabled={disabled}
                    onClick={() =>
                      onChange({ ...section, items: section.items.filter((current) => current.id !== item.id) })
                    }
                  >
                    <XIcon />
                  </Button>
                ) : null}
              </div>
              {itemMissing ? <FieldError id={`${itemId}-error`}>{t("settings.termsItemRequired")}</FieldError> : null}
            </Field>
          );
        })}
        {/* //-------end-section-items----// */}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={disabled}
          onClick={() => onChange({ ...section, items: [...section.items, newDraftItem()] })}
        >
          <PlusIcon data-icon="inline-start" />
          {t("settings.termsAddItem")}
        </Button>
      </FieldGroup>
    </FieldSet>
  );
}
//-------end-terms-section-fields----//
