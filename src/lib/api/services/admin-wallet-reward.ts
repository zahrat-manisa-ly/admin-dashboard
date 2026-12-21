import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  RewardRuleAction,
  RewardRuleResponse,
  UpsertRewardRuleRequest,
} from "@/lib/api/types/admin-wallet-reward";

export const adminWalletRewardApi = {
  //--------reward-rules----//
  async listRewardRules(signal?: AbortSignal): Promise<RewardRuleResponse[]> {
    return (await apiClient.get<RewardRuleResponse[]>(endpoints.adminWalletV1.rewardRules, { signal })).data;
  },

  async upsertRewardRule(action: RewardRuleAction, input: UpsertRewardRuleRequest): Promise<RewardRuleResponse> {
    return (await apiClient.put<RewardRuleResponse>(endpoints.adminWalletV1.rewardRule(action), input)).data;
  },
  //-------end-reward-rules----//
};
