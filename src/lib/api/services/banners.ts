import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { BannerImage, BannerResponse, CreateBannerRequest, UpdateBannerRequest } from "@/lib/api/types/banners";

export const bannersApi = {
  //--------banners----//
  async list(signal?: AbortSignal): Promise<BannerImage[]> {
    return (await apiClient.get<BannerImage[]>(endpoints.bannersV1.list, { signal })).data;
  },
  async create(input: CreateBannerRequest): Promise<BannerResponse> {
    const body = new FormData();
    body.append("file", input.file);
    body.append("priority", String(input.priority));
    return (await apiClient.post<BannerResponse>(endpoints.bannersV1.adminList, body)).data;
  },
  async updatePriority(bannerId: string, input: UpdateBannerRequest): Promise<BannerResponse> {
    return (await apiClient.patch<BannerResponse>(endpoints.bannersV1.adminDetail(bannerId), input)).data;
  },
  async remove(bannerId: string): Promise<void> {
    await apiClient.delete(endpoints.bannersV1.adminDetail(bannerId));
  },
  //-------end-banners----//
};
