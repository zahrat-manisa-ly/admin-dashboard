"use client";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/language-provider";
import type { KycStatus } from "@/lib/api/types/kyc";

const statusBadges = {
  pending: { variant: "outline", label: "kyc.statusPending" },
  approved: { variant: "default", label: "kyc.statusApproved" },
  rejected: { variant: "destructive", label: "kyc.statusRejected" },
} as const satisfies Record<KycStatus, { variant: string; label: string }>;

//--------kyc-status-badge----//
export function KycStatusBadge({ status }: { status: KycStatus }) {
  const { t } = useI18n();
  const badge = statusBadges[status];

  return <Badge variant={badge.variant}>{t(badge.label)}</Badge>;
}
//-------end-kyc-status-badge----//
