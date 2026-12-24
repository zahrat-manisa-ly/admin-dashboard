"use client";

import { useState } from "react";

import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftRightIcon,
  BanknoteIcon,
  CreditCardIcon,
  GiftIcon,
  HandCoinsIcon,
  LandmarkIcon,
  LockIcon,
  type LucideIcon,
  PencilIcon,
  PlaneIcon,
  SendIcon,
  WalletIcon,
} from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import type { FeeService, ServiceFee } from "@/lib/api/types/wallet-fees";
import { walletFeesQueryOptions } from "@/lib/query/wallet-fees";

import { ServiceFeeDialog } from "./service-fee-dialog";

//--------service-copy----//
const serviceCopy: Record<FeeService, { title: string; description: string; icon: LucideIcon }> = {
  "customer.transfer": {
    title: "settings.feeTransferTitle",
    description: "settings.feeTransferDescription",
    icon: ArrowLeftRightIcon,
  },
  "order.payment": {
    title: "settings.feeOrderTitle",
    description: "settings.feeOrderDescription",
    icon: PlaneIcon,
  },
  "withdrawal.bank": {
    title: "settings.feeWithdrawalTitle",
    description: "settings.feeWithdrawalDescription",
    icon: LandmarkIcon,
  },
  "deposit.cash": {
    title: "settings.feeCashTitle",
    description: "settings.feeCashDescription",
    icon: BanknoteIcon,
  },
  "deposit.tlync": {
    title: "settings.feeTlyncTitle",
    description: "settings.feeTlyncDescription",
    icon: CreditCardIcon,
  },
  "reward.to_main": {
    title: "settings.feeRewardMainTitle",
    description: "settings.feeRewardMainDescription",
    icon: WalletIcon,
  },
  "reward.to_customer": {
    title: "settings.feeRewardCustomerTitle",
    description: "settings.feeRewardCustomerDescription",
    icon: SendIcon,
  },
  "reward.payout": {
    title: "settings.feeRewardPayoutTitle",
    description: "settings.feeRewardPayoutDescription",
    icon: GiftIcon,
  },
  "loan.principal": {
    title: "settings.feeLoanTitle",
    description: "settings.feeLoanDescription",
    icon: HandCoinsIcon,
  },
};
//-------end-service-copy----//

//--------service-fees-card----//
export function ServiceFeesCard() {
  const { t } = useI18n();
  const [editing, setEditing] = useState<ServiceFee | null>(null);
  const feesQuery = useQuery(walletFeesQueryOptions());
  const fees = feesQuery.data;

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b pt-(--card-spacing)">
        <CardTitle>{t("settings.feesTitle")}</CardTitle>
        <CardDescription>{t("settings.feesDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="p-0" aria-busy={feesQuery.isFetching}>
        {feesQuery.isPending ? (
          <div className="flex flex-col gap-4 p-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-12 w-full" />
            ))}
          </div>
        ) : null}

        {fees && fees.length === 0 ? (
          <p className="p-4 text-muted-foreground text-sm">{t("settings.feesEmpty")}</p>
        ) : null}

        {fees && fees.length > 0 ? (
          <ul className="divide-y" aria-label={t("settings.feesTitle")}>
            {fees.map((fee) => (
              <li key={fee.service}>
                <ServiceFeeRow fee={fee} onEdit={() => setEditing(fee)} />
              </li>
            ))}
          </ul>
        ) : null}

        {!feesQuery.isPending && !fees ? (
          <div className="p-4">
            <AccessError error={feesQuery.error} retry={() => void feesQuery.refetch()} busy={feesQuery.isFetching} />
          </div>
        ) : null}
      </CardContent>

      {editing && editing.version !== null ? (
        <ServiceFeeDialog
          key={editing.service}
          fee={editing}
          version={editing.version}
          title={t(serviceCopy[editing.service].title)}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </Card>
  );
}
//-------end-service-fees-card----//

//--------service-fee-row----//
function ServiceFeeRow({ fee, onEdit }: { fee: ServiceFee; onEdit: () => void }) {
  const { t } = useI18n();
  // A service the dashboard does not know yet still shows, under its API name.
  const copy: (typeof serviceCopy)[FeeService] | undefined = serviceCopy[fee.service];
  const Icon = copy?.icon ?? WalletIcon;
  const title = copy ? t(copy.title) : fee.service;
  // The API needs the loaded version to accept a change.
  const editable = Boolean(copy) && fee.configurable && fee.version !== null;

  return (
    <div className="flex items-start gap-3 p-4 sm:items-center">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="break-words font-medium text-sm">{title}</h3>
          {copy ? <p className="text-muted-foreground text-sm">{t(copy.description)}</p> : null}
        </div>
        <FeeValue fee={fee} />
      </div>
      <div className="flex w-9 shrink-0 justify-end">
        {editable ? (
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t("settings.feeEditLabel", { service: title })}
            onClick={onEdit}
          >
            <PencilIcon />
          </Button>
        ) : (
          <span className="grid size-7 place-items-center text-muted-foreground" title={t("settings.feeLocked")}>
            <LockIcon className="size-4" aria-hidden="true" />
            <span className="sr-only">{t("settings.feeLocked")}</span>
          </span>
        )}
      </div>
    </div>
  );
}
//-------end-service-fee-row----//

//--------fee-value----//
function FeeValue({ fee }: { fee: ServiceFee }) {
  const { t, formatNumber, formatCurrency } = useI18n();
  if (!fee.configured) return <Badge variant="outline">{t("settings.feeNotSet")}</Badge>;

  const percent = fee.basis_points
    ? t("settings.feePercentValue", { value: formatNumber(fee.basis_points / 100) })
    : null;
  const fixed = fee.fixed_minor ? formatDinarAmount(fee.fixed_minor, "LYD", formatCurrency) : null;
  if (!percent && !fixed) return <Badge variant="secondary">{t("settings.feeNone")}</Badge>;

  return (
    <span className="flex shrink-0 flex-wrap items-center gap-1.5 font-medium text-sm tabular-nums">
      {percent ? <bdi>{percent}</bdi> : null}
      {percent && fixed ? <span aria-hidden="true">+</span> : null}
      {fixed ? <bdi>{fixed}</bdi> : null}
    </span>
  );
}
//-------end-fee-value----//
