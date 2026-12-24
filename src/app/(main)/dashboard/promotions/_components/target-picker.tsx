"use client";

import { type ReactNode, useId } from "react";

import { XIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import type { Page } from "@/lib/api/types/users";
import { cn } from "@/lib/utils";

export interface TargetOption {
  id: string;
  label: string;
  detail?: string;
}

interface TargetQuery {
  data: Pick<Page<unknown>, "page" | "pages"> | undefined;
  isPending: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  refetch: () => unknown;
}

//--------target-picker----//
/** A paged list with checkboxes. The selection is kept across pages and searches. */
export function TargetPicker({
  legend,
  options,
  query,
  selected,
  labels,
  onLabel,
  max,
  emptyText,
  disabled,
  search,
  onChange,
  onPageChange,
}: {
  legend: string;
  options: TargetOption[];
  query: TargetQuery;
  selected: string[];
  /** Names of picked options. The API returns only ids, so a saved id has no name until its page is shown. */
  labels: Record<string, string>;
  onLabel: (id: string, label: string) => void;
  max: number;
  emptyText: string;
  disabled?: boolean;
  search?: ReactNode;
  onChange: (ids: string[]) => void;
  onPageChange: (page: number) => void;
}) {
  const { t, formatNumber } = useI18n();
  const baseId = useId();
  const labelOf = (id: string) => options.find((option) => option.id === id)?.label ?? labels[id] ?? id;
  const full = selected.length >= max;
  const pageInfo = query.data;

  function toggle(option: TargetOption, checked: boolean) {
    onLabel(option.id, option.label);
    onChange(checked ? [...selected, option.id] : selected.filter((id) => id !== option.id));
  }

  return (
    <FieldSet className="min-w-0 gap-2" disabled={disabled}>
      <FieldLegend variant="label">{legend}</FieldLegend>
      {search}

      {/* //--------options----// */}
      <div className="overflow-hidden rounded-lg border" aria-busy={query.isFetching}>
        {query.isPending ? <Skeleton className="m-3 h-20" /> : null}
        {!query.isPending && !pageInfo ? (
          <div className="p-3">
            <AccessError error={query.error} busy={query.isFetching} />
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => void query.refetch()}>
              {t("promotions.retry")}
            </Button>
          </div>
        ) : null}
        {pageInfo && options.length === 0 ? (
          <p className="p-4 text-center text-muted-foreground text-sm">{emptyText}</p>
        ) : null}
        {options.length > 0 ? (
          <ul
            className={cn("max-h-52 divide-y overflow-y-auto", query.isPlaceholderData && "opacity-50")}
            aria-label={legend}
          >
            {options.map((option) => {
              const checked = selected.includes(option.id);
              const optionId = `${baseId}-${option.id}`;
              return (
                <li key={option.id} className="flex items-center gap-3 px-3 py-2">
                  <Checkbox
                    id={optionId}
                    checked={checked}
                    disabled={Boolean(disabled) || (full && !checked)}
                    onCheckedChange={(next) => toggle(option, next === true)}
                  />
                  <label htmlFor={optionId} className="flex min-w-0 flex-1 cursor-pointer flex-col">
                    <span className="truncate font-medium text-sm">
                      <bdi>{option.label}</bdi>
                    </span>
                    {option.detail ? (
                      <span className="truncate text-muted-foreground text-xs">{option.detail}</span>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>
        ) : null}
        {pageInfo && pageInfo.pages > 1 ? (
          <div className="flex items-center justify-between gap-2 border-t px-3 py-2">
            <span className="text-muted-foreground text-xs">
              {t("promotions.pageOf", { page: formatNumber(pageInfo.page), pages: formatNumber(pageInfo.pages) })}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={pageInfo.page <= 1 || query.isPlaceholderData}
                onClick={() => onPageChange(pageInfo.page - 1)}
              >
                {t("promotions.previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={pageInfo.page >= pageInfo.pages || query.isPlaceholderData}
                onClick={() => onPageChange(pageInfo.page + 1)}
              >
                {t("promotions.next")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
      {/* //-------end-options----// */}

      {/* //--------selection----// */}
      <p className="text-muted-foreground text-xs" aria-live="polite">
        {t("promotions.selectedCount", { count: formatNumber(selected.length), max: formatNumber(max) })}
      </p>
      {selected.length > 0 ? (
        <ul className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto" aria-label={t("promotions.selected")}>
          {selected.map((id) => (
            <li key={id} className="min-w-0 max-w-full">
              <Badge variant="secondary" className="max-w-full pe-0.5">
                <span dir="auto" className="truncate">
                  {labelOf(id)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="size-4 rounded-full"
                  aria-label={t("promotions.remove", { name: labelOf(id) })}
                  onClick={() => onChange(selected.filter((item) => item !== id))}
                >
                  <XIcon />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      {/* //-------end-selection----// */}
    </FieldSet>
  );
}
//-------end-target-picker----//
