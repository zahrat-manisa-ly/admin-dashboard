"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BanknoteIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminPaymentsApi } from "@/lib/api/services/admin-payments";
import { adminDepositQueryOptions, adminDepositsListQueryOptions } from "@/lib/query/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

import { PaymentDetails } from "./payment-details";
import { PaymentFilters } from "./payment-filters";
import { PaymentsPagination } from "./payments-pagination";
import { PaymentsTable } from "./payments-table";
import { ReviewDialog } from "./review-dialog";

const pageSize = 10;

export function DepositsPanel() {
  const { t, formatNumber, inlineEnd } = useI18n();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewMode, setReviewMode] = useState<"approve" | "reject" | null>(null);

  //--------list----//
  const listQuery = useQuery(
    adminDepositsListQueryOptions({
      page,
      size: pageSize,
      method: method || null,
      status: status || null,
    }),
  );
  //-------end-list----//

  //--------detail----//
  const detailQuery = useQuery(adminDepositQueryOptions(selectedId));
  //-------end-detail----//

  const pageInfo = listQuery.data;
  const total = pageInfo?.total ?? 0;

  function invalidateDeposits() {
    void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.deposits.all });
    void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.cash.all });
    if (selectedId) {
      void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.deposit(selectedId) });
    }
  }

  return (
    <>
      <Card className="gap-0 py-0">
        {/* //--------header----// */}
        <CardHeader className="flex flex-col gap-4 border-b py-4!">
          <div className="flex flex-col gap-1">
            <CardTitle className="flex items-center gap-2">
              {t("deposits.deposits")}
              {total > 0 ? (
                <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                  {t("deposits.totalCount", { count: formatNumber(total) })}
                </Badge>
              ) : null}
            </CardTitle>
            <CardDescription>{t("deposits.summary")}</CardDescription>
          </div>
          <PaymentFilters
            filters={[
              {
                key: "method",
                label: t("deposits.methodFilter"),
                allLabel: t("deposits.allMethods"),
                value: method,
                options: [
                  { value: "cash", label: t("deposits.cash") },
                  { value: "tlync", label: t("deposits.tlync") },
                ],
                onChange: (next) => {
                  setMethod(next);
                  setPage(1);
                },
              },
              {
                key: "status",
                label: t("deposits.statusFilter"),
                allLabel: t("deposits.allStatuses"),
                value: status,
                options: [{ value: "pending_approval", label: t("deposits.pendingApproval") }],
                onChange: (next) => {
                  setStatus(next);
                  setPage(1);
                },
              },
            ]}
            onClear={() => {
              setMethod("");
              setStatus("");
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
              <PaymentsTable
                rows={pageInfo.items}
                kind="method"
                emptyTitle={t("deposits.emptyDeposits")}
                emptyDescription={t("deposits.emptyDepositsDescription")}
                emptyIcon={<BanknoteIcon />}
                onView={setSelectedId}
              />
              <PaymentsPagination page={pageInfo} onPageChange={setPage} />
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
        <SheetContent side={inlineEnd} className="overflow-y-auto" showCloseButton={false}>
          <SheetHeader className="pe-12">
            <SheetTitle>{t("deposits.depositDetails")}</SheetTitle>
            <SheetDescription>{detailQuery.data?.user_name?.trim() || t("deposits.unknownCustomer")}</SheetDescription>
          </SheetHeader>
          <SheetCloseButton label={t("deposits.close")} />
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
            {detailQuery.data ? (
              <PaymentDetails
                payment={detailQuery.data}
                onApprove={() => setReviewMode("approve")}
                onReject={() => setReviewMode("reject")}
              />
            ) : null}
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

      {selectedId && reviewMode ? (
        <DepositReviewActions
          depositId={selectedId}
          mode={reviewMode}
          onOpenChange={(open) => !open && setReviewMode(null)}
          onCompleted={invalidateDeposits}
        />
      ) : null}
    </>
  );
}

function DepositReviewActions({
  depositId,
  mode,
  onOpenChange,
  onCompleted,
}: {
  depositId: string;
  mode: "approve" | "reject";
  onOpenChange: (open: boolean) => void;
  onCompleted: () => void;
}) {
  //--------deposit-review----//
  const approveMutation = useMutation({
    mutationFn: (note: string) => adminPaymentsApi.approveDeposit(depositId, note ? { note } : {}),
  });
  const rejectMutation = useMutation({
    mutationFn: (reason: string) => adminPaymentsApi.rejectDeposit(depositId, { reason }),
  });
  //-------end-deposit-review----//

  return (
    <ReviewDialog
      open
      mode={mode}
      pending={approveMutation.isPending || rejectMutation.isPending}
      onOpenChange={onOpenChange}
      onApprove={async (note) => {
        await approveMutation.mutateAsync(note);
        onCompleted();
      }}
      onReject={async (reason) => {
        await rejectMutation.mutateAsync(reason);
        onCompleted();
      }}
    />
  );
}
