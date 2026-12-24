import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  KycDecisionRequest,
  KycDocumentDownload,
  KycDocumentType,
  KycReview,
  KycReviewsPage,
  ListKycReviewsParams,
} from "@/lib/api/types/kyc";

export const kycApi = {
  //--------kyc----//
  async list(params: ListKycReviewsParams, signal?: AbortSignal): Promise<KycReviewsPage> {
    return (
      await apiClient.get<KycReviewsPage>(endpoints.kycV1.adminList, {
        params: { status: params.status, page: params.page ?? 1, size: params.size ?? 50 },
        signal,
      })
    ).data;
  },
  async getDocument(reviewId: string, document: KycDocumentType, signal?: AbortSignal): Promise<KycDocumentDownload> {
    return (await apiClient.get<KycDocumentDownload>(endpoints.kycV1.adminDocument(reviewId, document), { signal }))
      .data;
  },
  async decide(reviewId: string, input: KycDecisionRequest): Promise<KycReview> {
    return (await apiClient.post<KycReview>(endpoints.kycV1.adminDecision(reviewId), input)).data;
  },
  //-------end-kyc----//
};
