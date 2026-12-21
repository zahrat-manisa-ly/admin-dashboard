"use client";

import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/language-provider";
import type { WithdrawalStatus } from "@/lib/api/types/admin-wallet-operation";

//--------status-options----//
export const withdrawalStatuses = [
  "requested",
  "needs_confirmation",
  "pending",
  "approved",
  "payout_started",
  "settled",
  "failed",
  "rejected",
  "expired",
  "unknown",
  "draft",
] as const satisfies readonly WithdrawalStatus[];

export const transferStatuses = ["needs_confirmation", "pending", "posted", "failed", "expired"] as const;

const knownStatuses = new Set<string>([...withdrawalStatuses, ...transferStatuses]);
//-------end-status-options----//

//--------status-tones----//
type StatusTone = "success" | "progress" | "waiting" | "danger" | "neutral";

const statusTones: Record<string, StatusTone> = {
  settled: "success",
  posted: "success",
  approved: "progress",
  payout_started: "progress",
  requested: "waiting",
  pending: "waiting",
  needs_confirmation: "waiting",
  failed: "danger",
  rejected: "danger",
};

const toneStyles: Record<StatusTone, string> = {
  success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  progress: "border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  waiting: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  danger: "border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  neutral: "border-border bg-muted text-muted-foreground",
};
//-------end-status-tones----//

//--------status-label----//
export function useStatusLabel() {
  const { t } = useI18n();

  return (status: string) => (knownStatuses.has(status) ? t(`wallet-operations.status_${status}`) : status);
}
//-------end-status-label----//

//--------status-badge----//
export function OperationStatusBadge({ status }: { status: string }) {
  const statusLabel = useStatusLabel();

  return (
    <Badge variant="outline" className={cn("font-normal", toneStyles[statusTones[status] ?? "neutral"])}>
      {statusLabel(status)}
    </Badge>
  );
}
//-------end-status-badge----//
