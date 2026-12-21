"use client";

import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/language-provider";

//--------label-maps----//
const methodKeys: Record<string, string> = {
  cash: "deposits.cash",
  tlync: "deposits.tlync",
};

const purposeKeys: Record<string, string> = {
  wallet_deposit: "deposits.walletDeposit",
  order_payment: "deposits.orderPayment",
};

const statusKeys: Record<string, string> = {
  pending_approval: "deposits.pendingApproval",
  pending: "deposits.status_pending",
  complete: "deposits.status_complete",
  completed: "deposits.status_complete",
  rejected: "deposits.status_rejected",
  failed: "deposits.status_failed",
  expired: "deposits.status_expired",
  cancelled: "deposits.status_cancelled",
};

const fulfillmentKeys: Record<string, string> = {
  fulfilled: "deposits.fulfillment_fulfilled",
  pending: "deposits.fulfillment_pending",
  failed: "deposits.fulfillment_failed",
  cancelled: "deposits.fulfillment_cancelled",
};
//-------end-label-maps----//

//--------payment-labels----//
export function usePaymentLabels() {
  const { t } = useI18n();
  const label = (keys: Record<string, string>, value: string) => {
    const key = keys[value];
    return key ? t(key) : value;
  };

  return {
    method: (value: string) => label(methodKeys, value),
    purpose: (value: string) => label(purposeKeys, value),
    status: (value: string) => label(statusKeys, value),
    fulfillment: (value: string) => label(fulfillmentKeys, value),
  };
}
//-------end-payment-labels----//

//--------status-badge----//
type StatusTone = "success" | "waiting" | "danger" | "neutral";

const statusTones: Record<string, StatusTone> = {
  complete: "success",
  completed: "success",
  pending_approval: "waiting",
  pending: "waiting",
  rejected: "danger",
  failed: "danger",
};

const toneStyles: Record<StatusTone, string> = {
  success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  waiting: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  danger: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  neutral: "border-border bg-muted text-muted-foreground",
};

export function PaymentStatusBadge({ status }: { status: string }) {
  const labels = usePaymentLabels();

  return (
    <Badge variant="outline" className={cn("font-normal", toneStyles[statusTones[status] ?? "neutral"])}>
      {labels.status(status)}
    </Badge>
  );
}
//-------end-status-badge----//
