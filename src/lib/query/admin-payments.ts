import { keepPreviousData, mutationOptions, queryOptions } from "@tanstack/react-query";

import { adminPaymentsApi } from "@/lib/api/services/admin-payments";
import type {
  ApproveAdminCashOrderRequest,
  ApproveAdminDepositRequest,
  CreateTlyncReconciliationRequest,
  ListAdminCashPaymentsParams,
  ListAdminDepositsParams,
  ListTlyncReconciliationParams,
  RejectAdminCashOrderRequest,
  RejectAdminDepositRequest,
} from "@/lib/api/types/admin-payments";
import { adminPaymentKeys } from "@/lib/query/keys";

//--------deposits----//
export function adminDepositsListQueryOptions(params: ListAdminDepositsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;
  const method = params.method ?? "";
  const status = params.status ?? "";

  return queryOptions({
    queryKey: adminPaymentKeys.deposits.list(page, pageSize, method, status),
    queryFn: ({ signal }) => adminPaymentsApi.listDeposits(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function adminDepositQueryOptions(depositId: string | null) {
  return queryOptions({
    queryKey: adminPaymentKeys.deposit(depositId),
    queryFn: ({ signal }) => adminPaymentsApi.getDeposit(depositId ?? "", signal),
    enabled: Boolean(depositId),
  });
}

export function adminDepositApproveMutationOptions() {
  return mutationOptions({
    mutationFn: ({ depositId, input }: { depositId: string; input?: ApproveAdminDepositRequest }) =>
      adminPaymentsApi.approveDeposit(depositId, input),
  });
}

export function adminDepositRejectMutationOptions() {
  return mutationOptions({
    mutationFn: ({ depositId, input }: { depositId: string; input: RejectAdminDepositRequest }) =>
      adminPaymentsApi.rejectDeposit(depositId, input),
  });
}
//-------end-deposits----//

//--------cash-review----//
export function adminCashPaymentsListQueryOptions(params: ListAdminCashPaymentsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;
  const purpose = params.purpose ?? "";
  const status = params.status ?? "";

  return queryOptions({
    queryKey: adminPaymentKeys.cash.list(page, pageSize, purpose, status),
    queryFn: ({ signal }) => adminPaymentsApi.listCashPayments(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function adminCashOrderQueryOptions(paymentId: string | null) {
  return queryOptions({
    queryKey: adminPaymentKeys.cashOrder(paymentId),
    queryFn: ({ signal }) => adminPaymentsApi.getCashOrder(paymentId ?? "", signal),
    enabled: Boolean(paymentId),
  });
}

export function adminCashOrderApproveMutationOptions() {
  return mutationOptions({
    mutationFn: ({ paymentId, input }: { paymentId: string; input?: ApproveAdminCashOrderRequest }) =>
      adminPaymentsApi.approveCashOrder(paymentId, input),
  });
}

export function adminCashOrderRejectMutationOptions() {
  return mutationOptions({
    mutationFn: ({ paymentId, input }: { paymentId: string; input: RejectAdminCashOrderRequest }) =>
      adminPaymentsApi.rejectCashOrder(paymentId, input),
  });
}
//-------end-cash-review----//

//--------tlync-reconciliation----//
export function adminTlyncReconciliationsListQueryOptions(params: ListTlyncReconciliationParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 20;

  return queryOptions({
    queryKey: adminPaymentKeys.reconciliations.list(page, pageSize),
    queryFn: ({ signal }) => adminPaymentsApi.listTlyncReconciliations(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function adminTlyncReconciliationQueryOptions(recId: string | null) {
  return queryOptions({
    queryKey: adminPaymentKeys.reconciliation(recId),
    queryFn: ({ signal }) => adminPaymentsApi.getTlyncReconciliation(recId ?? "", signal),
    enabled: Boolean(recId),
  });
}

export function adminTlyncReconciliationCreateMutationOptions() {
  return mutationOptions({
    mutationFn: ({ input, idempotencyKey }: { input: CreateTlyncReconciliationRequest; idempotencyKey?: string }) =>
      adminPaymentsApi.createTlyncReconciliation(input, idempotencyKey),
  });
}
//-------end-tlync-reconciliation----//
