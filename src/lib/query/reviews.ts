import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { reviewsApi } from "@/lib/api/services/reviews";
import type { ListAdminReviewsParams } from "@/lib/api/types/reviews";
import { reviewKeys } from "@/lib/query/keys";

//--------reviews----//
export function adminReviewsListQueryOptions(params: ListAdminReviewsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;
  const visible = params.visible ?? null;

  return queryOptions({
    queryKey: reviewKeys.lists.list(page, pageSize, visible),
    queryFn: ({ signal }) => reviewsApi.list({ page, size: pageSize, visible }, signal),
    placeholderData: keepPreviousData,
  });
}

export function adminReviewQueryOptions(reviewId: string | null) {
  return queryOptions({
    queryKey: reviewKeys.detail(reviewId),
    queryFn: ({ signal }) => reviewsApi.get(reviewId ?? "", signal),
    enabled: Boolean(reviewId),
  });
}
//-------end-reviews----//
