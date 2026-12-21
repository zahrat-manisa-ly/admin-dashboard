import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  AdminCashOrderReviewResponse,
  AdminCashPaymentPage,
  AdminCashPaymentResponse,
  AdminDepositPage,
  AdminDepositResponse,
  AdminDepositReviewResponse,
  ApproveAdminCashOrderRequest,
  ApproveAdminDepositRequest,
  CreateTlyncReconciliationRequest,
  ListAdminCashPaymentsParams,
  ListAdminDepositsParams,
  ListTlyncReconciliationParams,
  RejectAdminCashOrderRequest,
  RejectAdminDepositRequest,
  TlyncReconciliationPage,
  TlyncReconciliationReport,
} from "@/lib/api/types/admin-payments";

export const adminPaymentsApi = {
  //--------deposits----//
  async listDeposits(params: ListAdminDepositsParams = {}, signal?: AbortSignal): Promise<AdminDepositPage> {
    return (
      await apiClient.get<AdminDepositPage>(endpoints.adminWalletV1.deposits, {
        params: {
          ...(params.page !== undefined ? { page: params.page } : {}),
          ...(params.size !== undefined ? { size: params.size } : {}),
          ...(params.method ? { method: params.method } : {}),
          ...(params.status ? { status: params.status } : {}),
        },
        signal,
      })
    ).data;
  },

  async getDeposit(depositId: string, signal?: AbortSignal): Promise<AdminDepositResponse> {
    return (await apiClient.get<AdminDepositResponse>(endpoints.adminWalletV1.deposit(depositId), { signal })).data;
  },

  async approveDeposit(depositId: string, input: ApproveAdminDepositRequest = {}): Promise<AdminDepositReviewResponse> {
    return (await apiClient.post<AdminDepositReviewResponse>(endpoints.adminWalletV1.depositApprove(depositId), input))
      .data;
  },

  async rejectDeposit(depositId: string, input: RejectAdminDepositRequest): Promise<AdminDepositReviewResponse> {
    return (await apiClient.post<AdminDepositReviewResponse>(endpoints.adminWalletV1.depositReject(depositId), input))
      .data;
  },
  //-------end-deposits----//

  //--------cash-review----//
  async listCashPayments(
    params: ListAdminCashPaymentsParams = {},
    signal?: AbortSignal,
  ): Promise<AdminCashPaymentPage> {
    return (
      await apiClient.get<AdminCashPaymentPage>(endpoints.adminPaymentsV1.cash, {
        params: {
          ...(params.page !== undefined ? { page: params.page } : {}),
          ...(params.size !== undefined ? { size: params.size } : {}),
          ...(params.purpose ? { purpose: params.purpose } : {}),
          ...(params.status ? { status: params.status } : {}),
        },
        signal,
      })
    ).data;
  },

  async getCashOrder(paymentId: string, signal?: AbortSignal): Promise<AdminCashPaymentResponse> {
    return (await apiClient.get<AdminCashPaymentResponse>(endpoints.adminPaymentsV1.cashOrder(paymentId), { signal }))
      .data;
  },

  async approveCashOrder(
    paymentId: string,
    input: ApproveAdminCashOrderRequest = {},
  ): Promise<AdminCashOrderReviewResponse> {
    return (
      await apiClient.post<AdminCashOrderReviewResponse>(endpoints.adminPaymentsV1.cashOrderApprove(paymentId), input)
    ).data;
  },

  async rejectCashOrder(paymentId: string, input: RejectAdminCashOrderRequest): Promise<AdminCashOrderReviewResponse> {
    return (
      await apiClient.post<AdminCashOrderReviewResponse>(endpoints.adminPaymentsV1.cashOrderReject(paymentId), input)
    ).data;
  },
  //-------end-cash-review----//

  //--------tlync-reconciliation----//
  async createTlyncReconciliation(
    input: CreateTlyncReconciliationRequest,
    idempotencyKey?: string,
  ): Promise<TlyncReconciliationReport> {
    return (
      await apiClient.post<TlyncReconciliationReport>(endpoints.adminPaymentsV1.tlyncReconciliation, input, {
        headers: {
          "Idempotency-Key": idempotencyKey ?? crypto.randomUUID(),
        },
      })
    ).data;
  },

  async listTlyncReconciliations(
    params: ListTlyncReconciliationParams = {},
    signal?: AbortSignal,
  ): Promise<TlyncReconciliationPage> {
    return (
      await apiClient.get<TlyncReconciliationPage>(endpoints.adminPaymentsV1.tlyncReconciliation, {
        params: {
          ...(params.page !== undefined ? { page: params.page } : {}),
          ...(params.size !== undefined ? { size: params.size } : {}),
        },
        signal,
      })
    ).data;
  },

  async getTlyncReconciliation(recId: string, signal?: AbortSignal): Promise<TlyncReconciliationReport> {
    return (
      await apiClient.get<TlyncReconciliationReport>(endpoints.adminPaymentsV1.tlyncReconciliationReport(recId), {
        signal,
      })
    ).data;
  },
  //-------end-tlync-reconciliation----//
};
