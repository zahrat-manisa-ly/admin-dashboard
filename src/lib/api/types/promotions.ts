import type { Page } from "@/lib/api/types/users";

/** Contracts for the admin endpoints of the Promotions tag. Amounts ending in `_minor` are in minor units. */

//--------promotions----//
export type PromotionKind = "discount" | "coupon";
export type PromotionStatus = "draft" | "active" | "disabled";
export type PromotionValueType = "percentage" | "fixed";
export type PromotionCombination = "exclusive" | "combinable";

/**
 * POST /api/v1/admin/promotions and PUT /api/v1/admin/promotions/{promotion_id}. The API accepts missing fields and
 * resets them to their defaults, so every field is required here.
 */
export interface PromotionWrite {
  kind: PromotionKind;
  name: string;
  code: string | null;
  status: PromotionStatus;
  value_type: PromotionValueType;
  value: number;
  combination: PromotionCombination;
  minimum_minor: number;
  maximum_discount_minor: number | null;
  total_limit: number | null;
  per_customer_limit: number | null;
  starts_at: string | null;
  ends_at: string | null;
  offer_refs: string[];
  customer_ids: string[];
  group_ids: string[];
}

/** Item inside GET /api/v1/admin/promotions. */
export interface Promotion extends PromotionWrite {
  id: string;
}

export interface PromotionUsage {
  reserved: number;
  consumed: number;
  released: number;
}

/** GET /api/v1/admin/promotions/{promotion_id} */
export interface PromotionDetail extends Promotion {
  usage: PromotionUsage;
}

export type PromotionsPage = Page<Promotion>;

/** GET /api/v1/admin/promotions */
export interface ListPromotionsParams {
  kind?: PromotionKind | null;
  page?: number;
  size?: number;
}
//-------end-promotions----//

//--------promotion-groups----//
/** POST /api/v1/admin/promotion-groups and PUT /api/v1/admin/promotion-groups/{group_id}. PUT replaces the group. */
export interface PromotionGroupWrite {
  name: string;
  customer_ids: string[];
}

/** Item inside GET /api/v1/admin/promotion-groups. */
export interface PromotionGroup extends PromotionGroupWrite {
  id: string;
}

export type PromotionGroupsPage = Page<PromotionGroup>;

export interface ListPromotionGroupsParams {
  page?: number;
  size?: number;
}
//-------end-promotion-groups----//
