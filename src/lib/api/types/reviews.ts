import type { Page } from "@/lib/api/types/users";

/** Contracts for the Admin reviews tag. */

//--------reviews----//
/** Item inside GET /api/v1/admin/reviews, and the response of the detail and visibility endpoints. */
export interface AdminReview {
  id: string;
  /** 1 to 5 in increments of 0.5. */
  score: number;
  description: string | null;
  created_at: string;
  user_id: string;
  /** Not returned by the backend yet; the screen shows "-" until it is. */
  user_name?: string | null;
  visible: boolean;
  /** Employee who last changed the visibility; null while nobody has. */
  reviewed_by: string | null;
  /** Not returned by the backend yet; the screen shows "-" until it is. */
  reviewed_by_name?: string | null;
  reviewed_at: string | null;
  updated_at: string;
}

export type AdminReviewsPage = Page<AdminReview>;

/** GET /api/v1/admin/reviews. Leave `visible` out to list every review. */
export interface ListAdminReviewsParams {
  visible?: boolean | null;
  page?: number;
  size?: number;
}

/** PATCH /api/v1/admin/reviews/{review_id}/visibility */
export interface UpdateReviewVisibilityRequest {
  visible: boolean;
}
//-------end-reviews----//
