"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { HashIcon, LandmarkIcon, SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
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

//--------debounced-field----//
function DebouncedFilterInput({
  value,
  label,
  icon,
  inputMode,
  onCommit,
}: {
  value: string;
  label: string;
  icon: ReactNode;
  inputMode?: "numeric" | "text";
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;

  useEffect(() => {
    setDraft((current) => (current.trim() === value ? current : value));
  }, [value]);

  useEffect(() => {
    const next = draft.trim();
    if (next === value) return;
    const timeout = window.setTimeout(() => commitRef.current(next), searchDelayMs);
    return () => window.clearTimeout(timeout);
  }, [draft, value]);

  return (
    <InputGroup className="w-full">
      <InputGroupInput
        type="search"
        value={draft}
        inputMode={inputMode}
        aria-label={label}
        placeholder={label}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onCommit(draft.trim());
        }}
      />
      <InputGroupAddon>{icon}</InputGroupAddon>
    </InputGroup>
  );
}
//-------end-debounced-field----//

export function WithdrawalFilters({
  filters,
  onChange,
}: {
  filters: WithdrawalFilterValues;
  onChange: (patch: Partial<WithdrawalFilterValues>) => void;
}) {
  const { t } = useI18n();
  const hasFilters = Boolean(filters.userName || filters.status || filters.accountNumber || filters.iban);

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
      {/* //--------toolbar----// */}
      <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <DebouncedFilterInput
          value={filters.userName}
          label={t("wallet-operations.searchCustomer")}
          icon={<SearchIcon />}
          onCommit={(userName) => onChange({ userName })}
        />

        <StatusFilter
          statuses={withdrawalStatuses}
          value={filters.status}
          className="sm:w-full"
          onChange={(status) => onChange({ status })}
        />

        <DebouncedFilterInput
          value={filters.accountNumber}
          label={t("wallet-operations.accountNumberFilter")}
          icon={<HashIcon />}
          inputMode="numeric"
          onCommit={(accountNumber) => onChange({ accountNumber })}
        />

        <DebouncedFilterInput
          value={filters.iban}
          label={t("wallet-operations.ibanFilter")}
          icon={<LandmarkIcon />}
          onCommit={(iban) => onChange({ iban })}
        />
      </div>

      {hasFilters ? (
        <Button variant="ghost" className="self-start lg:self-auto" onClick={() => onChange(emptyWithdrawalFilters)}>
          <XIcon data-icon="inline-start" />
          {t("wallet-operations.clearAll")}
        </Button>
      ) : null}
      {/* //-------end-toolbar----// */}
    </div>
  );
}
