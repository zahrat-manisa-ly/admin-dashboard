import { mutationOptions, queryOptions } from "@tanstack/react-query";

import { adminWalletRewardApi } from "@/lib/api/services/admin-wallet-reward";
import type { RewardRuleAction, UpsertRewardRuleRequest } from "@/lib/api/types/admin-wallet-reward";
import { walletRewardKeys } from "@/lib/query/keys";

//--------reward-rules----//
export function adminRewardRulesQueryOptions() {
  return queryOptions({
    queryKey: walletRewardKeys.rules,
    queryFn: ({ signal }) => adminWalletRewardApi.listRewardRules(signal),
  });
}

export function adminRewardRuleUpsertMutationOptions() {
  return mutationOptions({
    mutationFn: ({ action, input }: { action: RewardRuleAction; input: UpsertRewardRuleRequest }) =>
      adminWalletRewardApi.upsertRewardRule(action, input),
  });
}
//-------end-reward-rules----//
