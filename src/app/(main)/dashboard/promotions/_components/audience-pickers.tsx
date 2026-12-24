"use client";

import { useEffect, useState } from "react";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useI18n } from "@/i18n/language-provider";
import { customersApi } from "@/lib/api/services/customers";
import { customersKeys } from "@/lib/query/keys";
import { promotionGroupsQueryOptions } from "@/lib/query/promotions";

import { maxCustomers, maxGroups } from "./promotion-form";
import { TargetPicker } from "./target-picker";

interface PickerProps {
  selected: string[];
  labels: Record<string, string>;
  onLabel: (id: string, label: string) => void;
  disabled?: boolean;
  onChange: (ids: string[]) => void;
}

const customerPageSize = 10;
/** The largest page the API allows, so the names of most selected groups are known at once. */
const groupPageSize = 100;

//--------customer-picker----//
export function CustomerPicker({ selected, labels, onLabel, disabled, onChange }: PickerProps) {
  const { t } = useI18n();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  const customersQuery = useQuery({
    queryKey: customersKeys.list(page, customerPageSize, search),
    queryFn: ({ signal }) => customersApi.list({ page, size: customerPageSize, search }, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <TargetPicker
      legend={t("promotions.customers")}
      options={(customersQuery.data?.items ?? []).map((customer) => {
        const contact = customer.email || customer.phone_number || "";
        return {
          id: customer.id,
          label: `${customer.first_name} ${customer.last_name}`.trim() || contact || customer.id,
          detail: contact,
        };
      })}
      query={customersQuery}
      selected={selected}
      labels={labels}
      onLabel={onLabel}
      max={maxCustomers}
      emptyText={t("promotions.customersEmpty")}
      disabled={disabled}
      onChange={onChange}
      onPageChange={setPage}
      search={
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={searchText}
            aria-label={t("promotions.customersSearch")}
            placeholder={t("promotions.customersSearch")}
            onChange={(event) => setSearchText(event.target.value)}
            onKeyDown={(event) => {
              // Enter would submit the form around this picker.
              if (event.key === "Enter") event.preventDefault();
            }}
          />
        </InputGroup>
      }
    />
  );
}
//-------end-customer-picker----//

//--------group-picker----//
export function GroupPicker({ selected, labels, onLabel, disabled, onChange }: PickerProps) {
  const { t, formatNumber } = useI18n();
  const [page, setPage] = useState(1);
  const groupsQuery = useQuery(promotionGroupsQueryOptions({ page, size: groupPageSize }));

  return (
    <TargetPicker
      legend={t("promotions.groups")}
      options={(groupsQuery.data?.items ?? []).map((group) => ({
        id: group.id,
        label: group.name,
        detail: t("promotions.groupCustomers", { count: formatNumber(group.customer_ids.length) }),
      }))}
      query={groupsQuery}
      selected={selected}
      labels={labels}
      onLabel={onLabel}
      max={maxGroups}
      emptyText={t("promotions.groupsEmpty")}
      disabled={disabled}
      onChange={onChange}
      onPageChange={setPage}
    />
  );
}
//-------end-group-picker----//

//--------group-names----//
/** Finds the names of saved groups. A group outside the first page keeps its id. */
export function useGroupName(groupIds: string[]) {
  const groupsQuery = useQuery({
    ...promotionGroupsQueryOptions({ page: 1, size: groupPageSize }),
    enabled: groupIds.length > 0,
  });
  return (id: string) => groupsQuery.data?.items.find((group) => group.id === id)?.name ?? id;
}
//-------end-group-names----//
