import { keepPreviousData, mutationOptions, queryOptions } from "@tanstack/react-query";

import { adminWalletOperationApi } from "@/lib/api/services/admin-wallet-operation";
import type {
  ListAdminWithdrawalsParams,
  WithdrawalAction,
  WithdrawalActionDetails,
} from "@/lib/api/types/admin-wallet-operation";
import { walletOperationKeys } from "@/lib/query/keys";

//--------withdrawals----//
export function adminWithdrawalsListQueryOptions(params: ListAdminWithdrawalsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;
  const status = params.status ?? "";

  return queryOptions({
    queryKey: [
      ...walletOperationKeys.withdrawals.list(page, pageSize, status),
      params.account_number ?? "",
      params.iban_number ?? "",
      params.user_name ?? "",
    ] as const,
    queryFn: ({ signal }) => adminWalletOperationApi.listWithdrawals(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function adminWithdrawalQueryOptions(withdrawalId: string | null) {
  return queryOptions({
    queryKey: walletOperationKeys.withdrawal(withdrawalId),
    queryFn: ({ signal }) => adminWalletOperationApi.getWithdrawal(withdrawalId ?? "", signal),
    enabled: Boolean(withdrawalId),
  });
}

export function adminWithdrawalEvidenceQueryOptions(withdrawalId: string | null) {
  return queryOptions({
    queryKey: walletOperationKeys.withdrawalEvidence(withdrawalId),
    queryFn: ({ signal }) => adminWalletOperationApi.getWithdrawalEvidence(withdrawalId ?? "", signal),
    enabled: Boolean(withdrawalId),
  });
}

export function adminWithdrawalActionMutationOptions() {
  return mutationOptions({
    mutationFn: ({
      withdrawalId,
      action,
      details,
    }: {
      withdrawalId: string;
      action: WithdrawalAction;
      details?: WithdrawalActionDetails | null;
    }) => adminWalletOperationApi.applyWithdrawalAction(withdrawalId, action, details),
  });
}

export function adminWithdrawalEvidenceUploadMutationOptions() {
  return mutationOptions({
    mutationFn: ({ withdrawalId, file }: { withdrawalId: string; file: Blob }) =>
      adminWalletOperationApi.uploadWithdrawalEvidence(withdrawalId, file),
  });
}
//-------end-withdrawals----//
