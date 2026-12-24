import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  AdminReview,
  AdminReviewsPage,
  ListAdminReviewsParams,
  UpdateReviewVisibilityRequest,
} from "@/lib/api/types/reviews";

export const reviewsApi = {
  //--------reviews----//
  async list(params: ListAdminReviewsParams = {}, signal?: AbortSignal): Promise<AdminReviewsPage> {
    return (
      await apiClient.get<AdminReviewsPage>(endpoints.reviewsV1.adminList, {
        params: {
          page: params.page ?? 1,
          size: params.size ?? 50,
          ...(typeof params.visible === "boolean" ? { visible: params.visible } : {}),
        },
        signal,
      })
    ).data;
  },
  async get(reviewId: string, signal?: AbortSignal): Promise<AdminReview> {
    return (await apiClient.get<AdminReview>(endpoints.reviewsV1.adminDetail(reviewId), { signal })).data;
  },
  async updateVisibility(reviewId: string, input: UpdateReviewVisibilityRequest): Promise<AdminReview> {
    return (await apiClient.patch<AdminReview>(endpoints.reviewsV1.adminVisibility(reviewId), input)).data;
  },
  //-------end-reviews----//
};
