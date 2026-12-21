import type { Page } from "@/lib/api/types/users";

/** Contracts for admin deposits, cash review, and T-Lync reconciliation. */

//--------deposits----//
export interface ListAdminDepositsParams {
  page?: number;
  size?: number;
  method?: string | null;
  status?: string | null;
}

/** Item inside GET /api/v1/admin/wallet/deposits */
export interface AdminDepositResponse {
  id: string;
  method: string;
  purpose: string;
  amount_minor: number;
  currency: string;
  fulfillment_status: string;
  payment_status: string;
  user_id: string;
  created_at: string;
  receipt_reference?: string | null;
  review_note?: string | null;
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
export interface AdminCashPaymentResponse {
  id: string;
  order_id?: string | null;
  method: string;
  purpose: string;
  amount_minor: number;
  currency: string;
  payment_reference?: string | null;
  payment_status: string;
  fulfillment_status: string;
  user_id: string;
  created_at?: string;
  receipt_reference?: string | null;
  review_note?: string | null;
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
