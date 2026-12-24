"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { WalletIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { SheetCloseButton } from "@/app/(main)/dashboard/_components/sheet-close-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminPaymentsApi } from "@/lib/api/services/admin-payments";
import type { AdminCashPaymentResponse, AdminPaymentBase } from "@/lib/api/types/admin-payments";
import {
  adminCashOrderQueryOptions,
  adminCashPaymentsListQueryOptions,
  adminDepositQueryOptions,
} from "@/lib/query/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

import { PaymentDetails } from "./payment-details";
import { PaymentFilters } from "./payment-filters";
import { PaymentsPagination } from "./payments-pagination";
import { PaymentsTable } from "./payments-table";
import { ReviewDialog } from "./review-dialog";

const pageSize = 10;

export function CashPanel() {
  const { t, formatNumber, inlineEnd } = useI18n();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<AdminCashPaymentResponse | null>(null);
  const [reviewMode, setReviewMode] = useState<"approve" | "reject" | null>(null);

  //--------list----//
  const listQuery = useQuery(
    adminCashPaymentsListQueryOptions({
      page,
      size: pageSize,
      purpose: purpose || null,
      status: status || null,
    }),
  );
  //-------end-list----//

  const selectedId = selected?.id ?? null;
  const isDeposit = selected?.purpose === "wallet_deposit";

  //--------detail----//
  const depositDetailQuery = useQuery({
    ...adminDepositQueryOptions(isDeposit ? selectedId : null),
    enabled: Boolean(isDeposit && selectedId),
  });
  const cashOrderDetailQuery = useQuery({
    ...adminCashOrderQueryOptions(!isDeposit ? selectedId : null),
    enabled: Boolean(selectedId && !isDeposit),
  });
  //-------end-detail----//

  const pageInfo = listQuery.data;
  const total = pageInfo?.total ?? 0;
  const detail = isDeposit ? depositDetailQuery.data : cashOrderDetailQuery.data;
  const detailPending = isDeposit ? depositDetailQuery.isPending : cashOrderDetailQuery.isPending;
  const detailError = isDeposit ? depositDetailQuery.error : cashOrderDetailQuery.error;
  const detailFetching = isDeposit ? depositDetailQuery.isFetching : cashOrderDetailQuery.isFetching;

  function invalidateCash() {
    void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.cash.all });
    void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.deposits.all });
    if (selectedId) {
      void queryClient.invalidateQueries({ queryKey: adminPaymentKeys.cashOrder(selectedId) });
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
              {t("deposits.cashQueue")}
              {total > 0 ? (
                <Badge variant="secondary" className="bg-primary/10 font-normal text-primary">
                  {t("deposits.totalCount", { count: formatNumber(total) })}
                </Badge>
              ) : null}
            </CardTitle>
            <CardDescription>{t("deposits.emptyCashDescription")}</CardDescription>
          </div>
          <PaymentFilters
            filters={[
              {
                key: "purpose",
                label: t("deposits.purposeFilter"),
                allLabel: t("deposits.allPurposes"),
                value: purpose,
                options: [
                  { value: "wallet_deposit", label: t("deposits.walletDeposit") },
                  { value: "order_payment", label: t("deposits.orderPayment") },
                ],
                onChange: (next) => {
                  setPurpose(next);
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
              setPurpose("");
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
                kind="purpose"
                emptyTitle={t("deposits.emptyCash")}
                emptyDescription={t("deposits.emptyCashDescription")}
                emptyIcon={<WalletIcon />}
                onView={(id) => setSelected(pageInfo.items.find((item) => item.id === id) ?? null)}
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
      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side={inlineEnd} className="overflow-y-auto" showCloseButton={false}>
          <SheetHeader className="pe-12">
            <SheetTitle>{t("deposits.cashDetails")}</SheetTitle>
            <SheetDescription>{selected?.user_name?.trim() || t("deposits.unknownCustomer")}</SheetDescription>
          </SheetHeader>
          <SheetCloseButton label={t("deposits.close")} />
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailPending ? <Skeleton className="h-40 w-full" /> : null}
            {detail ? (
              <PaymentDetails
                payment={detail}
                onApprove={() => setReviewMode("approve")}
                onReject={() => setReviewMode("reject")}
              />
            ) : null}
            {!detailPending && !detail && selectedId ? (
              <AccessError
                error={detailError}
                retry={() => void (isDeposit ? depositDetailQuery.refetch() : cashOrderDetailQuery.refetch())}
                busy={detailFetching}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
      {/* //-------end-detail-sheet----// */}

      {selected && reviewMode ? (
        <CashReviewActions
          payment={selected}
          mode={reviewMode}
          onOpenChange={(open) => !open && setReviewMode(null)}
          onCompleted={invalidateCash}
        />
      ) : null}
    </>
  );
}

function CashReviewActions({
  payment,
  mode,
  onOpenChange,
  onCompleted,
}: {
  payment: AdminCashPaymentResponse;
  mode: "approve" | "reject";
  onOpenChange: (open: boolean) => void;
  onCompleted: () => void;
}) {
  const isDeposit = payment.purpose === "wallet_deposit";

  //--------cash-review----//
  const approveMutation = useMutation({
    mutationFn: (note: string): Promise<AdminPaymentBase> =>
      isDeposit
        ? adminPaymentsApi.approveDeposit(payment.id, note ? { note } : {})
        : adminPaymentsApi.approveCashOrder(payment.id, note ? { note } : {}),
  });
  const rejectMutation = useMutation({
    mutationFn: (reason: string): Promise<AdminPaymentBase> =>
      isDeposit
        ? adminPaymentsApi.rejectDeposit(payment.id, { reason })
        : adminPaymentsApi.rejectCashOrder(payment.id, { reason }),
  });
  //-------end-cash-review----//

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
