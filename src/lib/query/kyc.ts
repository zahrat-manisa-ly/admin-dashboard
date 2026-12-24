import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { kycApi } from "@/lib/api/services/kyc";
import type { KycDocumentDownload, KycDocumentType, ListKycReviewsParams } from "@/lib/api/types/kyc";
import { kycKeys } from "@/lib/query/keys";

//--------kyc-reviews----//
export function kycReviewsListQueryOptions({ status, page = 1, size = 50 }: ListKycReviewsParams) {
  return queryOptions({
    queryKey: kycKeys.lists.list(page, size, status),
    queryFn: ({ signal }) => kycApi.list({ status, page, size }, signal),
    placeholderData: keepPreviousData,
  });
}
//-------end-kyc-reviews----//

//--------kyc-document----//
const minimumRefreshMs = 30 * 1000;

/** Replace the signed URL at 80% of its lifetime, before it stops working. */
function documentLifetimeMs(document: KycDocumentDownload | undefined) {
  return Math.max(minimumRefreshMs, (document?.expires_in ?? 0) * 1000 * 0.8);
}

export function kycDocumentQueryOptions(reviewId: string, document: KycDocumentType) {
  return queryOptions({
    queryKey: kycKeys.document(reviewId, document),
    queryFn: ({ signal }) => kycApi.getDocument(reviewId, document, signal),
    staleTime: (query) => documentLifetimeMs(query.state.data),
    refetchInterval: (query) => (query.state.data ? documentLifetimeMs(query.state.data) : false),
    // Identity documents are sensitive: drop the link as soon as the review is closed.
    gcTime: 0,
  });
}
//-------end-kyc-document----//
