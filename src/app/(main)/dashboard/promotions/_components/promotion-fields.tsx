"use client";

import { type ComponentProps, useId } from "react";

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/i18n/language-provider";

//--------text-field----//
export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  suffix,
  disabled,
  ...inputProps
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  suffix?: string;
  disabled?: boolean;
} & Pick<ComponentProps<"input">, "dir" | "inputMode" | "maxLength" | "type">) {
  const id = useId();
  const invalid = Boolean(error) || undefined;
  const messageId = error || hint ? `${id}-message` : undefined;

  return (
    <Field data-invalid={invalid} data-disabled={disabled ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup dir={suffix ? "ltr" : undefined}>
        <InputGroupInput
          {...inputProps}
          id={id}
          autoComplete="off"
          value={value}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={messageId}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix ? (
          <InputGroupAddon align="inline-end">
            <InputGroupText>{suffix}</InputGroupText>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
      {error ? <FieldError id={messageId}>{error}</FieldError> : null}
      {hint && !error ? (
        <FieldDescription id={messageId} className="text-start">
          {hint}
        </FieldDescription>
      ) : null}
    </Field>
  );
}
//-------end-text-field----//

//--------choice-field----//
export function ChoiceField<Value extends string>({
  label,
  value,
  labels,
  onChange,
  error,
  disabled,
  disabledOption,
}: {
  label: string;
  value: Value;
  /** Message id of every option, in display order. */
  labels: Record<Value, string>;
  onChange: (value: Value) => void;
  error?: string;
  disabled?: boolean;
  disabledOption?: Value;
}) {
  const { t, direction } = useI18n();
  const id = useId();
  const options = Object.keys(labels) as Value[];

  return (
    <Field data-invalid={Boolean(error) || undefined} data-disabled={disabled ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        dir={direction}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          const option = options.find((item) => item === next);
          if (option) onChange(option);
        }}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option} value={option} disabled={option === disabledOption}>
                {t(labels[option])}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </Field>
  );
}
//-------end-choice-field----//
