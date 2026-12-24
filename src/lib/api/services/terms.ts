import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CreateTermsRequest, ListTermsParams, TermsPage, TermsVersion } from "@/lib/api/types/terms";

export const termsApi = {
  //--------terms----//
  async list(params: ListTermsParams = {}, signal?: AbortSignal): Promise<TermsPage> {
    return (
      await apiClient.get<TermsPage>(endpoints.terms.adminList, {
        params: { page: params.page ?? 1, size: params.size ?? 50 },
        signal,
      })
    ).data;
  },
  async get(termsId: string, signal?: AbortSignal): Promise<TermsVersion> {
    return (await apiClient.get<TermsVersion>(endpoints.terms.adminDetail(termsId), { signal })).data;
  },
  async create(input: CreateTermsRequest): Promise<TermsVersion> {
    return (await apiClient.post<TermsVersion>(endpoints.terms.adminList, input)).data;
  },
  async publish(termsId: string): Promise<TermsVersion> {
    return (await apiClient.post<TermsVersion>(endpoints.terms.adminPublish(termsId))).data;
  },
  //-------end-terms----//
};
