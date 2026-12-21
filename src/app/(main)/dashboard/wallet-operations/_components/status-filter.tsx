"use client";

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/i18n/language-provider";

import { useStatusLabel } from "./operation-status";

const allValue = "all";

//--------status-filter----//
export function StatusFilter({
  statuses,
  value,
  onChange,
}: {
  statuses: readonly string[];
  value: string;
  onChange: (status: string) => void;
}) {
  const { t, direction } = useI18n();
  const statusLabel = useStatusLabel();

  return (
    <Select dir={direction} value={value || allValue} onValueChange={(next) => onChange(next === allValue ? "" : next)}>
      <SelectTrigger aria-label={t("wallet-operations.status")} className="w-full sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value={allValue}>{t("wallet-operations.allStatuses")}</SelectItem>
          {statuses.map((status) => (
            <SelectItem key={status} value={status}>
              {statusLabel(status)}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
//-------end-status-filter----//
