"use client";

import type { ReactNode } from "react";

import { formatDinarAmount } from "@/app/(main)/dashboard/_components/format-amount";
import { CopyValueButton } from "@/app/(main)/dashboard/wallets/_components/copy-value-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/i18n/language-provider";
import type { AdminCashPaymentResponse, AdminPaymentBase } from "@/lib/api/types/admin-payments";

import { PaymentStatusBadge, usePaymentLabels } from "./payment-labels";

interface DetailRow {
  label: string;
  value: ReactNode;
  copy?: string;
  mono?: boolean;
}

//--------detail-section----//
function DetailSection({ title, rows }: { title: string; rows: DetailRow[] }) {
  return (
    <section className="flex flex-col gap-3" aria-label={title}>
      <h3 className="font-medium text-sm">{title}</h3>
      <dl className="flex flex-col gap-2.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground text-sm">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-1 text-end font-medium text-sm">
              <span
                className={row.mono ? "truncate font-mono text-xs" : "break-words"}
                dir={row.mono ? "ltr" : undefined}
              >
                {row.value}
              </span>
              {row.copy ? <CopyValueButton value={row.copy} /> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
//-------end-detail-section----//

//--------amount-helpers----//
function differs(a: number | string | null | undefined, b: number | string | null | undefined) {
  if (a === null || a === undefined || b === null || b === undefined) return false;
  return Number(a) !== Number(b);
}

function hasFee(value: number | string | null | undefined) {
  return value !== null && value !== undefined && Number(value) > 0;
}
//-------end-amount-helpers----//

export function PaymentDetails({
  payment,
  onApprove,
  onReject,
}: {
  payment: AdminPaymentBase & Pick<AdminCashPaymentResponse, "order_id">;
  onApprove: () => void;
  onReject: () => void;
}) {
  const { t, formatCurrency, formatDateTime } = useI18n();
  const labels = usePaymentLabels();
  const dash = t("deposits.notAvailable");
  const receipt = payment.receipt ?? null;
  const money = (value: number | string) => formatDinarAmount(value, payment.currency, formatCurrency);
  const date = (value: string | null | undefined) => (value ? formatDateTime(value) : null);
  const canReview = payment.payment_status === "pending_approval";
  const isRejected = payment.payment_status === "rejected";
  const reviewedAt = payment.reviewed_at ?? receipt?.approved_at ?? null;
  const orderId = payment.order_id ?? receipt?.order_id ?? null;
  const showFulfillment = payment.fulfillment_status === "failed" || payment.fulfillment_status === "cancelled";

  //--------operation-rows----//
  const operationRows: DetailRow[] = [
    ...(payment.deposit_reference
      ? [
          {
            label: t("deposits.depositReference"),
            value: payment.deposit_reference,
            copy: payment.deposit_reference,
            mono: true,
          },
        ]
      : []),
    { label: t("deposits.method"), value: labels.method(payment.method) },
    { label: t("deposits.purpose"), value: labels.purpose(payment.purpose) },
    ...(hasFee(payment.fee_minor) ? [{ label: t("deposits.fee"), value: money(payment.fee_minor ?? 0) }] : []),
    ...(differs(payment.total_deduction_minor, payment.amount_minor)
      ? [{ label: t("deposits.totalDeduction"), value: money(payment.total_deduction_minor ?? 0) }]
      : []),
    ...(differs(receipt?.wallet_credit_minor, payment.amount_minor)
      ? [{ label: t("deposits.walletCredit"), value: money(receipt?.wallet_credit_minor ?? 0) }]
      : []),
    ...(showFulfillment
      ? [{ label: t("deposits.fulfillmentStatus"), value: labels.fulfillment(payment.fulfillment_status) }]
      : []),
  ];
  //-------end-operation-rows----//

  //--------people-rows----//
  const peopleRows: DetailRow[] = [
    { label: t("deposits.customer"), value: payment.user_name?.trim() || t("deposits.unknownCustomer") },
    {
      label: t("deposits.reviewedBy"),
      value: payment.reviewed_by_name?.trim() || receipt?.approved_by_name?.trim() || t("deposits.notReviewed"),
    },
    ...(payment.review_note?.trim()
      ? [{ label: isRejected ? t("deposits.rejectReason") : t("deposits.reviewNote"), value: payment.review_note }]
      : []),
  ];
  //-------end-people-rows----//

  //--------timeline-rows----//
  const timelineRows: DetailRow[] = [
    { label: t("deposits.requestedAt"), value: date(payment.created_at ?? receipt?.requested_at) ?? dash },
    ...(reviewedAt ? [{ label: t("deposits.reviewedAt"), value: date(reviewedAt) }] : []),
    ...(receipt?.received_at && receipt.received_at !== reviewedAt
      ? [{ label: t("deposits.receivedAt"), value: date(receipt.received_at) }]
      : []),
  ];
  //-------end-timeline-rows----//

  //--------receipt-rows----//
  const receiptReference = receipt?.receipt_reference ?? payment.receipt_reference ?? null;
  const receiptRows: DetailRow[] = [
    ...(receiptReference
      ? [{ label: t("deposits.receiptReference"), value: receiptReference, copy: receiptReference, mono: true }]
      : []),
    ...(orderId ? [{ label: t("deposits.orderId"), value: orderId, copy: orderId, mono: true }] : []),
  ];
  //-------end-receipt-rows----//

  return (
    <div className="flex flex-col gap-5">
      {/* //--------summary----// */}
      <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">{t("deposits.amount")}</span>
            <span className="font-semibold text-2xl tabular-nums" dir="ltr">
              {money(payment.amount_minor)}
            </span>
          </div>
          <PaymentStatusBadge status={payment.payment_status} />
        </div>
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
      </div>
      {/* //-------end-summary----// */}

      <DetailSection title={t("deposits.sectionOperation")} rows={operationRows} />
      <Separator />
      <DetailSection title={t("deposits.sectionPeople")} rows={peopleRows} />
      <Separator />
      <DetailSection title={t("deposits.sectionTimeline")} rows={timelineRows} />
      {receiptRows.length > 0 ? (
        <>
          <Separator />
          <DetailSection title={t("deposits.sectionReceipt")} rows={receiptRows} />
        </>
      ) : null}
    </div>
  );
}
