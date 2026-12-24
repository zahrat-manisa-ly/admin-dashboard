import type { Page } from "@/lib/api/types/users";

/** Contracts for the Admin KYC tag. */

//--------kyc----//
export type KycStatus = "pending" | "approved" | "rejected";
export type KycDocumentType = "passport" | "selfie";

/** Item inside GET /api/v1/admin/kyc/reviews, and the response of the decision endpoint. */
export interface KycReview {
  id: string;
  user_id: string;
  /** The backend is adding this field; the screen shows "-" until it is returned. */
  user_name?: string | null;
  status: KycStatus;
  created_at: string;
  /** Name of the admin who decided. The backend is adding this field; the screen shows "-" until it is returned. */
  reviewed_by_name?: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
}

export type KycReviewsPage = Page<KycReview>;

/** GET /api/v1/admin/kyc/reviews. The API always filters by one status; it cannot list all of them at once. */
export interface ListKycReviewsParams {
  status: KycStatus;
  page?: number;
  size?: number;
}

/** GET /api/v1/admin/kyc/reviews/{review_id}/documents/{document} */
export interface KycDocumentDownload {
  url: string;
  /** Seconds until `url` stops working. */
  expires_in: number;
  content_type: string;
}

/** POST /api/v1/admin/kyc/reviews/{review_id}/decision. `reason` is at most 500 characters. */
export type KycDecisionRequest = { action: "approve" } | { action: "reject"; reason: string };
//-------end-kyc----//
