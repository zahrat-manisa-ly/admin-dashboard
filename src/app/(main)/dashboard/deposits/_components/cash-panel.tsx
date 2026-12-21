"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FilterIcon, WalletIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { adminPaymentsApi } from "@/lib/api/services/admin-payments";
import type { AdminCashPaymentResponse, AdminDepositResponse } from "@/lib/api/types/admin-payments";
import {
  adminCashOrderQueryOptions,
  adminCashPaymentsListQueryOptions,
  adminDepositQueryOptions,
} from "@/lib/query/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

import { PaymentsPagination } from "./payments-pagination";
import { PaymentsTable } from "./payments-table";
import { ReviewDialog } from "./review-dialog";

const pageSize = 10;

export function CashPanel() {
  const { t, formatNumber, formatDateTime, inlineEnd } = useI18n();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [purposeDraft, setPurposeDraft] = useState("all");
  const [statusDraft, setStatusDraft] = useState("all");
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
        <CardHeader className="border-b pt-(--card-spacing)">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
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
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end lg:w-auto">
              <Field className="min-w-0 flex-1 gap-1.5 lg:w-48">
                <FieldLabel>{t("deposits.purposeFilter")}</FieldLabel>
                <Select value={purposeDraft} onValueChange={setPurposeDraft}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">{t("deposits.all")}</SelectItem>
                      <SelectItem value="wallet_deposit">{t("deposits.walletDeposit")}</SelectItem>
                      <SelectItem value="order_payment">{t("deposits.orderPayment")}</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field className="min-w-0 flex-1 gap-1.5 lg:w-48">
                <FieldLabel>{t("deposits.statusFilter")}</FieldLabel>
                <Select value={statusDraft} onValueChange={setStatusDraft}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">{t("deposits.all")}</SelectItem>
                      <SelectItem value="pending_approval">{t("deposits.pendingApproval")}</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPage(1);
                    setPurpose(purposeDraft === "all" ? "" : purposeDraft);
                    setStatus(statusDraft === "all" ? "" : statusDraft);
                  }}
                >
                  <FilterIcon data-icon="inline-start" />
                  {t("deposits.applyFilter")}
                </Button>
                {purpose || status ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPurposeDraft("all");
                      setStatusDraft("all");
                      setPurpose("");
                      setStatus("");
                      setPage(1);
                    }}
                  >
                    {t("deposits.clearFilter")}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </CardHeader>
        {/* //-------end-header----// */}

        {/* //--------table----// */}
        <CardContent className="flex flex-col gap-4 p-4" aria-busy={listQuery.isFetching}>
          {listQuery.isPending ? <Skeleton className="h-48 w-full" /> : null}
          {pageInfo ? (
            <>
              <PaymentsTable
                rows={pageInfo.items.map((item) => ({
                  id: item.id,
                  status: item.payment_status,
                  amountMinor: item.amount_minor,
                  currency: item.currency,
                  createdAt: item.created_at,
                  secondary: item.purpose,
                }))}
                secondaryLabel={t("deposits.purpose")}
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
        <SheetContent side={inlineEnd} className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("deposits.cashDetails")}</SheetTitle>
            <SheetDescription>{selectedId}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailPending ? <Skeleton className="h-40 w-full" /> : null}
            {detail ? (
              <CashDetails
                payment={detail}
                formatDateTime={formatDateTime}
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

function CashDetails({
  payment,
  formatDateTime,
  onApprove,
  onReject,
}: {
  payment: AdminCashPaymentResponse | AdminDepositResponse;
  formatDateTime: (value: string) => string;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { t, formatCurrency } = useI18n();
  const dash = t("deposits.notAvailable");
  const canReview = payment.payment_status === "pending_approval";
  const orderId = "order_id" in payment ? payment.order_id : null;
  const paymentReference = "payment_reference" in payment ? payment.payment_reference : null;

  return (
    <div className="flex flex-col gap-4">
      <Badge variant="secondary" className="w-fit font-normal">
        {payment.payment_status}
      </Badge>
      {canReview ? (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={onApprove}>
            {t("deposits.approve")}
          </Button>
          <Button variant="outline" size="sm" onClick={onReject}>
            {t("deposits.reject")}
          </Button>
        </div>
      ) : null}
      <Separator />
      <div className="flex flex-col gap-3">
        <p className="font-medium text-sm">{t("deposits.fields")}</p>
        {[
          { label: t("deposits.id"), value: payment.id, dir: "ltr" as const },
          { label: t("deposits.purpose"), value: payment.purpose },
          {
            label: t("deposits.amount"),
            value: formatDinarAmount(payment.amount_minor, payment.currency, formatCurrency),
            dir: "ltr" as const,
          },
          { label: t("deposits.paymentStatus"), value: payment.payment_status },
          { label: t("deposits.fulfillmentStatus"), value: payment.fulfillment_status },
          { label: t("deposits.userId"), value: payment.user_id, dir: "ltr" as const },
          { label: t("deposits.orderId"), value: orderId ?? dash, dir: "ltr" as const },
          { label: t("deposits.paymentReference"), value: paymentReference ?? dash, dir: "ltr" as const },
          {
            label: t("deposits.created"),
            value: payment.created_at ? formatDateTime(payment.created_at) : dash,
            dir: "ltr" as const,
          },
          { label: t("deposits.receiptReference"), value: payment.receipt_reference ?? dash, dir: "ltr" as const },
          { label: t("deposits.reviewNote"), value: payment.review_note ?? dash },
        ].map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <p className="text-muted-foreground text-sm">{row.label}</p>
            <p className="break-all font-medium text-sm" dir={row.dir}>
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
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
    mutationFn: (note: string) =>
      isDeposit
        ? adminPaymentsApi.approveDeposit(payment.id, note ? { note } : {})
        : adminPaymentsApi.approveCashOrder(payment.id, note ? { note } : {}),
  });
  const rejectMutation = useMutation({
    mutationFn: (reason: string) =>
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
