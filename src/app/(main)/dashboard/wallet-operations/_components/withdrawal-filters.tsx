"use client";

import { useEffect, useState } from "react";

import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useI18n } from "@/i18n/language-provider";

import { withdrawalStatuses } from "./operation-status";
import { StatusFilter } from "./status-filter";

const searchDelayMs = 400;

export interface WithdrawalFilterValues {
  userName: string;
  status: string;
  accountNumber: string;
  iban: string;
}

export const emptyWithdrawalFilters: WithdrawalFilterValues = {
  userName: "",
  status: "",
  accountNumber: "",
  iban: "",
};

export function WithdrawalFilters({
  filters,
  onChange,
}: {
  filters: WithdrawalFilterValues;
  onChange: (patch: Partial<WithdrawalFilterValues>) => void;
}) {
  const { t, inlineEnd } = useI18n();
  const [search, setSearch] = useState(filters.userName);
  const [bankOpen, setBankOpen] = useState(false);
  const [accountDraft, setAccountDraft] = useState(filters.accountNumber);
  const [ibanDraft, setIbanDraft] = useState(filters.iban);
  const bankFilterCount = [filters.accountNumber, filters.iban].filter(Boolean).length;
  const hasFilters = Boolean(filters.userName || filters.status || bankFilterCount);

  //--------search-sync----//
  useEffect(() => {
    setSearch((current) => (current.trim() === filters.userName ? current : filters.userName));
  }, [filters.userName]);

  useEffect(() => {
    const next = search.trim();
    if (next === filters.userName) return;
    const timeout = window.setTimeout(() => onChange({ userName: next }), searchDelayMs);
    return () => window.clearTimeout(timeout);
  }, [search, filters.userName, onChange]);
  //-------end-search-sync----//

  function openBankFilters(open: boolean) {
    if (open) {
      setAccountDraft(filters.accountNumber);
      setIbanDraft(filters.iban);
    }
    setBankOpen(open);
  }

  function applyBankFilters() {
    onChange({ accountNumber: accountDraft.trim(), iban: ibanDraft.trim() });
    setBankOpen(false);
  }

  const bankChips: Array<{ key: string; label: string; value: string; clear: Partial<WithdrawalFilterValues> }> = [
    {
      key: "account-number",
      label: t("wallet-operations.accountNumberFilter"),
      value: filters.accountNumber,
      clear: { accountNumber: "" },
    },
    { key: "iban", label: t("wallet-operations.ibanFilter"), value: filters.iban, clear: { iban: "" } },
  ].filter((chip) => chip.value);

  return (
    <div className="flex flex-col gap-3">
      {/* //--------toolbar----// */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="sm:max-w-sm">
          <InputGroupInput
            type="search"
            value={search}
            aria-label={t("wallet-operations.searchCustomer")}
            placeholder={t("wallet-operations.searchCustomer")}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onChange({ userName: search.trim() });
            }}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>

        <StatusFilter
          statuses={withdrawalStatuses}
          value={filters.status}
          onChange={(status) => onChange({ status })}
        />

        <Popover open={bankOpen} onOpenChange={openBankFilters}>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontalIcon data-icon="inline-start" />
              {t("wallet-operations.moreFilters")}
              {bankFilterCount > 0 ? <Badge className="h-4 min-w-4 px-1 tabular-nums">{bankFilterCount}</Badge> : null}
            </Button>
          </PopoverTrigger>
          <PopoverContent align={inlineEnd === "right" ? "end" : "start"} className="w-80">
            <PopoverHeader>
              <PopoverTitle>{t("wallet-operations.bankFiltersTitle")}</PopoverTitle>
              <PopoverDescription>{t("wallet-operations.bankFiltersDescription")}</PopoverDescription>
            </PopoverHeader>
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                applyBankFilters();
              }}
            >
              <FieldGroup className="gap-3">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="withdrawal-account-filter">
                    {t("wallet-operations.accountNumberFilter")}
                  </FieldLabel>
                  <Input
                    id="withdrawal-account-filter"
                    value={accountDraft}
                    dir="ltr"
                    inputMode="numeric"
                    placeholder={t("wallet-operations.accountNumberPlaceholder")}
                    onChange={(event) => setAccountDraft(event.target.value)}
                  />
                </Field>
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="withdrawal-iban-filter">{t("wallet-operations.ibanFilter")}</FieldLabel>
                  <Input
                    id="withdrawal-iban-filter"
                    value={ibanDraft}
                    dir="ltr"
                    placeholder={t("wallet-operations.ibanPlaceholder")}
                    onChange={(event) => setIbanDraft(event.target.value)}
                  />
                </Field>
              </FieldGroup>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setBankOpen(false)}>
                  {t("wallet-operations.cancel")}
                </Button>
                <Button type="submit" size="sm">
                  {t("wallet-operations.applyFilter")}
                </Button>
              </div>
            </form>
          </PopoverContent>
        </Popover>
      </div>
      {/* //-------end-toolbar----// */}

      {/* //--------active-filters----// */}
      {hasFilters ? (
        <ul className="flex flex-wrap items-center gap-2" aria-label={t("wallet-operations.activeFilters")}>
          {bankChips.map((chip) => (
            <li key={chip.key}>
              <Button
                variant="secondary"
                size="xs"
                aria-label={t("wallet-operations.removeFilter", { label: chip.label })}
                onClick={() => onChange(chip.clear)}
              >
                <span className="text-muted-foreground">{chip.label}:</span>
                <span className="max-w-40 truncate" dir="ltr">
                  {chip.value}
                </span>
                <XIcon data-icon="inline-end" />
              </Button>
            </li>
          ))}
          <li>
            <Button variant="ghost" size="xs" onClick={() => onChange(emptyWithdrawalFilters)}>
              {t("wallet-operations.clearAll")}
            </Button>
          </li>
        </ul>
      ) : null}
      {/* //-------end-active-filters----// */}
    </div>
  );
}
