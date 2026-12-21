"use client";

import type { ReactNode } from "react";

import { EyeIcon } from "lucide-react";

import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/i18n/language-provider";

export interface PaymentTableRow {
  id: string;
  status: string;
  amountMinor: number;
  currency: string;
  createdAt?: string;
  secondary?: string | null;
}

export function PaymentsTable({
  rows,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  secondaryLabel,
  onView,
}: {
  rows: PaymentTableRow[];
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: ReactNode;
  secondaryLabel: string;
  onView: (id: string) => void;
}) {
  const { t, formatCurrency, formatDateTime } = useI18n();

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

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-start">{secondaryLabel}</TableHead>
          <TableHead className="text-start">{t("deposits.status")}</TableHead>
          <TableHead className="text-start">{t("deposits.amount")}</TableHead>
          <TableHead className="text-start">{t("deposits.created")}</TableHead>
          <TableHead className="text-end" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              <div className="flex min-w-0 flex-col gap-0.5">
                {row.secondary ? <span className="truncate font-medium">{row.secondary}</span> : null}
                <span className="max-w-48 truncate font-mono text-muted-foreground text-xs" dir="ltr">
                  {row.id}
                </span>
              </div>
            </TableCell>
            <TableCell>
              <Badge variant="secondary" className="font-normal">
                {row.status}
              </Badge>
            </TableCell>
            <TableCell>
              <span dir="ltr">{formatDinarAmount(row.amountMinor, row.currency, formatCurrency)}</span>
            </TableCell>
            <TableCell>
              <span className="text-muted-foreground text-sm" dir="ltr">
                {row.createdAt ? formatDateTime(row.createdAt) : t("deposits.notAvailable")}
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
    </Table>
  );
}
