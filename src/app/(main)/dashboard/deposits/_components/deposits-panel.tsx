"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BanknoteIcon, FilterIcon } from "lucide-react";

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
import type { AdminDepositResponse } from "@/lib/api/types/admin-payments";
import { adminDepositQueryOptions, adminDepositsListQueryOptions } from "@/lib/query/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

import { PaymentsPagination } from "./payments-pagination";
import { PaymentsTable } from "./payments-table";
import { ReviewDialog } from "./review-dialog";

const pageSize = 10;

export function DepositsPanel() {
  const { t, formatNumber, formatDateTime, inlineEnd } = useI18n();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [methodDraft, setMethodDraft] = useState("all");
  const [statusDraft, setStatusDraft] = useState("all");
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
        <CardHeader className="border-b pt-(--card-spacing)">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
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
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-end lg:w-auto">
              <Field className="min-w-0 flex-1 gap-1.5 lg:w-40">
                <FieldLabel>{t("deposits.methodFilter")}</FieldLabel>
                <Select value={methodDraft} onValueChange={setMethodDraft}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">{t("deposits.all")}</SelectItem>
                      <SelectItem value="cash">{t("deposits.cash")}</SelectItem>
                      <SelectItem value="tlync">{t("deposits.tlync")}</SelectItem>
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
                    setMethod(methodDraft === "all" ? "" : methodDraft);
                    setStatus(statusDraft === "all" ? "" : statusDraft);
                  }}
                >
                  <FilterIcon data-icon="inline-start" />
                  {t("deposits.applyFilter")}
                </Button>
                {method || status ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setMethodDraft("all");
                      setStatusDraft("all");
                      setMethod("");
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
                  secondary: item.method,
                }))}
                secondaryLabel={t("deposits.method")}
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
        <SheetContent side={inlineEnd} className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{t("deposits.depositDetails")}</SheetTitle>
            <SheetDescription>{selectedId}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            {detailQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
            {detailQuery.data ? (
              <DepositDetails
                deposit={detailQuery.data}
                formatDateTime={formatDateTime}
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

function DepositDetails({
  deposit,
  formatDateTime,
  onApprove,
  onReject,
}: {
  deposit: AdminDepositResponse;
  formatDateTime: (value: string) => string;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { t, formatCurrency } = useI18n();
  const dash = t("deposits.notAvailable");
  const canReview = deposit.method === "cash" && deposit.payment_status === "pending_approval";

  return (
    <div className="flex flex-col gap-4">
      <Badge variant="secondary" className="w-fit font-normal">
        {deposit.payment_status}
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
      <DetailRows
        rows={[
          { label: t("deposits.id"), value: deposit.id, dir: "ltr" },
          { label: t("deposits.method"), value: deposit.method },
          { label: t("deposits.purpose"), value: deposit.purpose },
          {
            label: t("deposits.amount"),
            value: formatDinarAmount(deposit.amount_minor, deposit.currency, formatCurrency),
            dir: "ltr",
          },
          { label: t("deposits.paymentStatus"), value: deposit.payment_status },
          { label: t("deposits.fulfillmentStatus"), value: deposit.fulfillment_status },
          { label: t("deposits.userId"), value: deposit.user_id, dir: "ltr" },
          { label: t("deposits.created"), value: formatDateTime(deposit.created_at), dir: "ltr" },
          { label: t("deposits.receiptReference"), value: deposit.receipt_reference ?? dash, dir: "ltr" },
          { label: t("deposits.reviewNote"), value: deposit.review_note ?? dash },
        ]}
      />
    </div>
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

function DetailRows({ rows }: { rows: Array<{ label: string; value: string; dir?: "ltr" | "rtl" }> }) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-3">
      <p className="font-medium text-sm">{t("deposits.fields")}</p>
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-1">
          <p className="text-muted-foreground text-sm">{row.label}</p>
          <p className="break-all font-medium text-sm" dir={row.dir}>
            {row.value}
          </p>
        </div>
      ))}
    </div>
  );
}
