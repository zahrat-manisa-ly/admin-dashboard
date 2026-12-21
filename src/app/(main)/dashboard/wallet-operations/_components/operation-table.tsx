"use client";

import type { ReactNode } from "react";

import { EyeIcon } from "lucide-react";

import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/i18n/language-provider";

import { OperationStatusBadge } from "./operation-status";

export interface OperationTableRow {
  id: string;
  status: string;
  amountMinor: string;
  currencyCode: string;
  createdAt: string;
  secondary?: string | null;
}

export function OperationTable({
  rows,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  secondaryLabel,
  onView,
}: {
  rows: OperationTableRow[];
  emptyTitle: string;
  emptyDescription: string;
  emptyIcon: ReactNode;
  secondaryLabel?: string;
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
          <TableHead className="text-start">{secondaryLabel ?? t("wallet-operations.id")}</TableHead>
          <TableHead className="text-start">{t("wallet-operations.status")}</TableHead>
          <TableHead className="text-start">{t("wallet-operations.amount")}</TableHead>
          <TableHead className="text-start">{t("wallet-operations.created")}</TableHead>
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
              <OperationStatusBadge status={row.status} />
            </TableCell>
            <TableCell>
              <span className="whitespace-nowrap tabular-nums">
                {formatDinarAmount(row.amountMinor, row.currencyCode, formatCurrency)}
              </span>
            </TableCell>
            <TableCell>
              <span className="whitespace-nowrap text-muted-foreground text-sm">{formatDateTime(row.createdAt)}</span>
            </TableCell>
            <TableCell className="text-end">
              <Button variant="outline" size="sm" onClick={() => onView(row.id)}>
                <EyeIcon data-icon="inline-start" />
                {t("wallet-operations.view")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
