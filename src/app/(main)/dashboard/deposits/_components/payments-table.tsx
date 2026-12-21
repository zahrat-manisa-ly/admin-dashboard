"use client";

import type { ReactNode } from "react";

import { EyeIcon } from "lucide-react";

import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/i18n/language-provider";
import type { AdminPaymentBase } from "@/lib/api/types/admin-payments";

import { PaymentStatusBadge, usePaymentLabels } from "./payment-labels";

export function PaymentsTable({
  rows,
  kind,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  onView,
}: {
  rows: AdminPaymentBase[];
  kind: "method" | "purpose";
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: ReactNode;
  onView: (id: string) => void;
}) {
  const { t, formatCurrency, formatDateTime } = useI18n();
  const labels = usePaymentLabels();
  const dash = t("deposits.notAvailable");

  //--------empty-state----//
  if (rows.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">{emptyIcon}</EmptyMedia>
          <EmptyTitle>{emptyTitle}</EmptyTitle>
          <EmptyDescription>{emptyDescription}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  //-------end-empty-state----//

  return (
    <Table>
      {/* //--------table-head----// */}
      <TableHeader>
        <TableRow>
          <TableHead className="text-start">{t("deposits.customer")}</TableHead>
          <TableHead className="text-start">
            {kind === "method" ? t("deposits.method") : t("deposits.purpose")}
          </TableHead>
          <TableHead className="text-start">{t("deposits.amount")}</TableHead>
          <TableHead className="text-start">{t("deposits.status")}</TableHead>
          <TableHead className="text-start">{t("deposits.created")}</TableHead>
          <TableHead className="text-end">
            <span className="sr-only">{t("deposits.view")}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      {/* //-------end-table-head----// */}

      {/* //--------table-body----// */}
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{row.user_name?.trim() || t("deposits.unknownCustomer")}</span>
                {row.deposit_reference ? (
                  <span className="max-w-40 truncate font-mono text-muted-foreground text-xs" dir="ltr">
                    {row.deposit_reference}
                  </span>
                ) : null}
              </div>
            </TableCell>
            <TableCell>{kind === "method" ? labels.method(row.method) : labels.purpose(row.purpose)}</TableCell>
            <TableCell>
              <span className="font-medium tabular-nums" dir="ltr">
                {formatDinarAmount(row.amount_minor, row.currency, formatCurrency)}
              </span>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <PaymentStatusBadge status={row.payment_status} />
                {row.reviewed_by_name?.trim() ? (
                  <span className="max-w-36 truncate text-muted-foreground text-xs">
                    {t("deposits.reviewedByName", { name: row.reviewed_by_name.trim() })}
                  </span>
                ) : null}
              </div>
            </TableCell>
            <TableCell>
              <span className="text-muted-foreground text-sm">
                {row.created_at ? formatDateTime(row.created_at) : dash}
              </span>
            </TableCell>
            <TableCell className="text-end">
              <Button variant="outline" size="sm" onClick={() => onView(row.id)}>
                <EyeIcon data-icon="inline-start" />
                {t("deposits.view")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      {/* //-------end-table-body----// */}
    </Table>
  );
}
