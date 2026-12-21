/** Contracts for the Admin wallet reward tag: /api/v1/admin/wallet/reward-rules. */

//--------reward-rules----//
export type RewardRuleAction = "order.paid" | "referral.qualified" | "invitation.accepted";

/** Item inside GET /api/v1/admin/wallet/reward-rules */
export interface RewardRuleResponse {
  action: RewardRuleAction | string;
  enabled: boolean;
  basis_points: number;
  fixed_minor: number;
}

/** PUT /api/v1/admin/wallet/reward-rules/{action} */
export interface UpsertRewardRuleRequest {
  enabled: boolean;
  basis_points: number;
  fixed_minor: number;
}
//-------end-reward-rules----//
