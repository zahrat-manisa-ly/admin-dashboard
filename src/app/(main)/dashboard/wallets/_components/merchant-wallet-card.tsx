"use client";

import { useQuery } from "@tanstack/react-query";
import { BookMarkedIcon, CircleDollarSignIcon, LockIcon, type LucideIcon, WalletIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminWalletApi } from "@/lib/api/services/admin-wallet";
import type { MerchantWalletSummary } from "@/lib/api/types/admin-wallet";
import { walletKeys } from "@/lib/query/keys";
import { cn } from "@/lib/utils";

import { CopyValueButton } from "./copy-value-button";

export function MerchantOverview() {
  const merchantQuery = useQuery({
    queryKey: walletKeys.merchant,
    queryFn: ({ signal }) => adminWalletApi.getMerchantWallet(signal),
  });

  //--------states----//
  if (merchantQuery.isPending) {
    return <Skeleton className="h-48 w-full rounded-xl" />;
  }

  if (!merchantQuery.data) {
    return (
      <AccessError
        error={merchantQuery.error}
        retry={() => void merchantQuery.refetch()}
        busy={merchantQuery.isFetching}
      />
    );
  }
  //-------end-states----//

  return <MerchantOverviewCard wallet={merchantQuery.data} />;
}

interface BalanceTile {
  key: string;
  label: string;
  hint: string;
  value: string;
  icon: LucideIcon;
  primary?: boolean;
}

function MerchantOverviewCard({ wallet }: { wallet: MerchantWalletSummary }) {
  const { t, formatCurrency } = useI18n();
  const money = (value: string) => formatDinarAmount(value, wallet.currency_code, formatCurrency);

  //--------balance-tiles----//
  const tiles: BalanceTile[] = [
    {
      key: "available",
      label: t("wallets.availableBalance"),
      hint: t("wallets.availableHint"),
      value: money(wallet.available_balance_minor),
      icon: CircleDollarSignIcon,
      primary: true,
    },
    {
      key: "reserved",
      label: t("wallets.reserved"),
      hint: t("wallets.reservedHint"),
      value: money(wallet.reserved_minor),
      icon: LockIcon,
    },
    {
      key: "book",
      label: t("wallets.bookBalance"),
      hint: t("wallets.bookHint"),
      value: money(wallet.book_balance_minor),
      icon: BookMarkedIcon,
    },
  ];
  //-------end-balance-tiles----//

  return (
    <Card className="gap-0 py-0">
      {/* //--------header----// */}
      <CardHeader className="border-b pt-(--card-spacing)">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              <WalletIcon className="size-4 text-muted-foreground" />
              {t("wallets.merchantWallet")}
            </CardTitle>
            <CardDescription>{t("wallets.merchantOverviewDescription")}</CardDescription>
          </div>
          {wallet.wallet_code ? (
            <div className="flex items-center gap-1 self-start rounded-lg border bg-muted/40 ps-3 text-sm">
              <span className="text-muted-foreground">{t("wallets.walletNumber")}</span>
              <span className="font-medium font-mono tabular-nums" dir="ltr">
                {wallet.wallet_code}
              </span>
              <CopyValueButton value={wallet.wallet_code} />
            </div>
          ) : null}
        </div>
      </CardHeader>
      {/* //-------end-header----// */}

      {/* //--------balances----// */}
      <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.key}
              className={cn(
                "flex flex-col gap-3 rounded-xl border p-4",
                tile.primary ? "border-primary/20 bg-primary/5" : "bg-muted/30",
              )}
            >
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-md",
                    tile.primary ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className={tile.primary ? "font-medium" : "text-muted-foreground"}>{tile.label}</span>
              </div>
              <p
                className={cn(
                  "font-semibold tabular-nums tracking-tight",
                  tile.primary ? "text-3xl text-primary" : "text-2xl",
                )}
              >
                <span dir="ltr">{tile.value}</span>
              </p>
              <p className="text-muted-foreground text-xs">{tile.hint}</p>
            </div>
          );
        })}
      </CardContent>
      {/* //-------end-balances----// */}
    </Card>
  );
}
