"use client";

import { useState } from "react";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowLeftRightIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminWalletOperationApi } from "@/lib/api/services/admin-wallet-operation";
import type { TransferResponse } from "@/lib/api/types/admin-wallet-operation";
import { walletOperationKeys } from "@/lib/query/keys";

import { DetailFields } from "./detail-fields";
import { OperationPagination } from "./operation-pagination";
import { OperationStatusBadge, transferStatuses, useStatusLabel } from "./operation-status";
import { OperationTable } from "./operation-table";
import { StatusFilter } from "./status-filter";

const pageSize = 10;

export function TransfersPanel() {
  const { t, formatNumber, formatDateTime, inlineEnd } = useI18n();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  //--------list----//
  const listQuery = useQuery({
    queryKey: walletOperationKeys.transfers.list(page, pageSize, status),
    queryFn: ({ signal }) =>
      adminWalletOperationApi.listTransfers({ page, size: pageSize, status: status || null }, signal),
    placeholderData: keepPreviousData,
  });
  //-------end-list----//

  //--------detail----//
  const detailQuery = useQuery({
    queryKey: walletOperationKeys.transfer(selectedId),
    queryFn: ({ signal }) => adminWalletOperationApi.getTransfer(selectedId ?? "", signal),
    enabled: Boolean(selectedId),
  });
  //-------end-detail----//

  const pageInfo = listQuery.data;
  const total = pageInfo?.total ?? 0;

  return (
    <>
      <Card className="gap-0 py-0">
        {/* //--------header----// */}
        <CardHeader className="flex flex-col gap-4 border-b py-4!">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              {t("wallet-operations.transfers")}
              {total > 0 ? (
                <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                  {t("wallet-operations.totalCount", { count: formatNumber(total) })}
                </Badge>
              ) : null}
            </CardTitle>
            <CardDescription>{t("wallet-operations.summary")}</CardDescription>
          </div>
          <StatusFilter
            statuses={transferStatuses}
            value={status}
            onChange={(next) => {
              setStatus(next);
              setPage(1);
            }}
          />
        </CardHeader>
        {/* //-------end-header----// */}

        {/* //--------table----// */}
        <CardContent className="flex flex-col gap-4 p-4" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? <Skeleton className="h-48 w-full" /> : null}
          {pageInfo ? (
            <>
              <OperationTable
                rows={pageInfo.items.map((item) => ({
                  id: item.id,
                  status: item.status,
                  amountMinor: item.amount_minor,
                  currencyCode: item.currency_code,
                  createdAt: item.created_at,
                  secondary:
                    item.sender_name || item.recipient_name
                      ? `${item.sender_name ?? t("wallet-operations.notAvailable")} → ${item.recipient_name ?? t("wallet-operations.notAvailable")}`
                      : null,
                }))}
                secondaryLabel={t("wallet-operations.parties")}
                emptyTitle={t("wallet-operations.emptyTransfers")}
                emptyDescription={t("wallet-operations.emptyTransfersDescription")}
                emptyIcon={<ArrowLeftRightIcon />}
                onView={setSelectedId}
              />
              <OperationPagination page={pageInfo} onPageChange={setPage} />
            </>
          ) : null}
          {!listQuery.isPending && !listQuery.data ? (
            <AccessError error={listQuery.error} retry={() => void listQuery.refetch()} busy={listQuery.isFetching} />
          ) : null}
        </CardContent>
        {/* //-------end-table----// */}
      </Card>

      {/* //--------detail-sheet----// */}
      <Sheet open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent side={inlineEnd} className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("wallet-operations.transferDetails")}</SheetTitle>
            <SheetDescription className="font-mono" dir="ltr">
              {selectedId}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
            {detailQuery.data ? <TransferDetails transfer={detailQuery.data} formatDateTime={formatDateTime} /> : null}
            {!detailQuery.isPending && !detailQuery.data && selectedId ? (
              <AccessError
                error={detailQuery.error}
                retry={() => void detailQuery.refetch()}
                busy={detailQuery.isFetching}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
      {/* //-------end-detail-sheet----// */}
    </>
  );
}

function TransferDetails({
  transfer,
  formatDateTime,
}: {
  transfer: TransferResponse;
  formatDateTime: (value: string) => string;
}) {
  const { t, formatCurrency } = useI18n();
  const statusLabel = useStatusLabel();
  const dash = t("wallet-operations.notAvailable");

  const rows = [
    { label: t("wallet-operations.id"), value: transfer.id, dir: "ltr" as const },
    { label: t("wallet-operations.status"), value: statusLabel(transfer.status) },
    { label: t("wallet-operations.pendingAction"), value: transfer.pending_action ?? dash },
    {
      label: t("wallet-operations.amount"),
      value: formatDinarAmount(transfer.amount_minor, transfer.currency_code, formatCurrency),
    },
    {
      label: t("wallet-operations.fee"),
      value: transfer.fee_minor ? formatDinarAmount(transfer.fee_minor, transfer.currency_code, formatCurrency) : dash,
    },
    {
      label: t("wallet-operations.totalDeduction"),
      value: transfer.total_deduction_minor
        ? formatDinarAmount(transfer.total_deduction_minor, transfer.currency_code, formatCurrency)
        : dash,
    },
    { label: t("wallet-operations.sender"), value: transfer.sender_name ?? dash },
    { label: t("wallet-operations.recipient"), value: transfer.recipient_name ?? dash },
    { label: t("wallet-operations.created"), value: formatDateTime(transfer.created_at) },
    {
      label: t("wallet-operations.expiresAt"),
      value: transfer.expires_at ? formatDateTime(transfer.expires_at) : dash,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <OperationStatusBadge status={transfer.status} />
      </div>
      <DetailFields title={t("wallet-operations.fields")} rows={rows} />
    </div>
  );
}
