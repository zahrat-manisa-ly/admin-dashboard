import type { Page } from "@/lib/api/types/users";

/** Contracts for admin deposits, cash review, and T-Lync reconciliation. */

//--------deposits----//
export interface ListAdminDepositsParams {
  page?: number;
  size?: number;
  method?: string | null;
  status?: string | null;
}

/** Receipt attached to a reviewed deposit or cash payment. */
export interface AdminPaymentReceipt {
  receipt_reference: string;
  amount_minor: number | string;
  currency: string;
  currency_precision?: number | null;
  order_id?: string | null;
  payment_id?: string | null;
  wallet_id?: string | null;
  wallet_credit_minor?: number | string | null;
  fee_minor?: number | string | null;
  total_deduction_minor?: number | string | null;
  requested_at?: string | null;
  approved_at?: string | null;
  received_at?: string | null;
  user_name?: string | null;
  approved_by_name?: string | null;
  note?: string | null;
  method?: string | null;
  purpose?: string | null;
}

/** Fields shared by deposits and cash payments. Minor amounts may arrive as strings. */
export interface AdminPaymentBase {
  id: string;
  method: string;
  purpose: string;
  amount_minor: number | string;
  currency: string;
  currency_precision?: number | null;
  currency_code?: string | null;
  fulfillment_status: string;
  payment_status: string;
  user_id: string;
  user_name?: string | null;
  wallet_id?: string | null;
  created_at?: string;
  deposit_reference?: string | null;
  fee_minor?: number | string | null;
  total_deduction_minor?: number | string | null;
  receipt_reference?: string | null;
  receipt?: AdminPaymentReceipt | null;
  review_note?: string | null;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  reviewed_by_name?: string | null;
}

/** Item inside GET /api/v1/admin/wallet/deposits */
export interface AdminDepositResponse extends AdminPaymentBase {
  created_at: string;
}

export type AdminDepositPage = Page<AdminDepositResponse>;

/** POST /api/v1/admin/wallet/deposits/{deposit_id}/approve */
export interface ApproveAdminDepositRequest {
  note?: string | null;
}

/** POST /api/v1/admin/wallet/deposits/{deposit_id}/reject */
export interface RejectAdminDepositRequest {
  reason: string;
}

/** Response of deposit approve or reject. Full payload also includes deposit and receipt fields. */
export type AdminDepositReviewResponse = AdminDepositResponse;
//-------end-deposits----//

//--------cash-review----//
export interface ListAdminCashPaymentsParams {
  page?: number;
  size?: number;
  purpose?: string | null;
  status?: string | null;
}

/** Item inside GET /api/v1/admin/payments/cash */
export interface AdminCashPaymentResponse extends AdminPaymentBase {
  order_id?: string | null;
  payment_reference?: string | null;
}

export type AdminCashPaymentPage = Page<AdminCashPaymentResponse>;

/** POST /api/v1/admin/payments/cash-orders/{payment_id}/approve */
export interface ApproveAdminCashOrderRequest {
  note?: string | null;
}

/** POST /api/v1/admin/payments/cash-orders/{payment_id}/reject */
export interface RejectAdminCashOrderRequest {
  reason: string;
}

/** Response of cash-order approve or reject. Full payload also includes payment and receipt fields. */
export type AdminCashOrderReviewResponse = AdminCashPaymentResponse;
//-------end-cash-review----//

//--------tlync-reconciliation----//
export interface ListTlyncReconciliationParams {
  page?: number;
  size?: number;
}

/** POST /api/v1/admin/payments/reconciliation/tlync */
export interface CreateTlyncReconciliationRequest {
  start: string;
  end: string;
}

export interface TlyncReconciliationSummary {
  id: string;
  requested_by: string;
  created_at: string;
  start: string;
  end: string;
  provider: string;
  coverage: string;
  provider_statement_complete: boolean;
  snapshot_at: string;
  completed_at: string | null;
  status: string;
  payment_count: number;
  matched_count: number;
  finding_count: number;
}

export type TlyncReconciliationPage = Page<TlyncReconciliationSummary>;

export interface TlyncReconciliationItem {
  payment_id: string;
  user_id: string;
  purpose: string;
  amount_minor: number;
  currency: string;
  fulfillment_status: string;
  result: string;
  findings: unknown[];
  receipts: unknown[];
  wallet_evidence: unknown;
}

/** GET /api/v1/admin/payments/reconciliation/tlync/{rec_id} */
export interface TlyncReconciliationReport extends TlyncReconciliationSummary {
  items: TlyncReconciliationItem[];
}
//-------end-tlync-reconciliation----//
