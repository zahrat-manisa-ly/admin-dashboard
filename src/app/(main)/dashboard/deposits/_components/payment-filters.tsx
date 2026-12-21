"use client";

import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/i18n/language-provider";

const allValue = "all";

export interface PaymentFilterDefinition {
  key: string;
  label: string;
  allLabel: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

//--------payment-filters----//
export function PaymentFilters({ filters, onClear }: { filters: PaymentFilterDefinition[]; onClear: () => void }) {
  const { t, direction } = useI18n();
  const hasFilters = filters.some((filter) => filter.value);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {filters.map((filter) => (
        <Select
          key={filter.key}
          dir={direction}
          value={filter.value || allValue}
          onValueChange={(next) => filter.onChange(next === allValue ? "" : next)}
        >
          <SelectTrigger aria-label={filter.label} className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={allValue}>{filter.allLabel}</SelectItem>
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ))}

      {hasFilters ? (
        <Button variant="ghost" className="self-start sm:self-auto" onClick={onClear}>
          <XIcon data-icon="inline-start" />
          {t("deposits.clearFilter")}
        </Button>
      ) : null}
    </div>
  );
}
//-------end-payment-filters----//
