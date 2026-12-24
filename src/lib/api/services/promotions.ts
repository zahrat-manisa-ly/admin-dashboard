import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type {
  ListPromotionGroupsParams,
  ListPromotionsParams,
  Promotion,
  PromotionDetail,
  PromotionGroup,
  PromotionGroupsPage,
  PromotionGroupWrite,
  PromotionsPage,
  PromotionWrite,
} from "@/lib/api/types/promotions";

export const promotionsApi = {
  //--------promotions----//
  async list(params: ListPromotionsParams = {}, signal?: AbortSignal): Promise<PromotionsPage> {
    return (
      await apiClient.get<PromotionsPage>(endpoints.promotionsV1.adminList, {
        params: {
          page: params.page ?? 1,
          size: params.size ?? 50,
          ...(params.kind ? { kind: params.kind } : {}),
        },
        signal,
      })
    ).data;
  },
  async get(promotionId: string, signal?: AbortSignal): Promise<PromotionDetail> {
    return (await apiClient.get<PromotionDetail>(endpoints.promotionsV1.adminDetail(promotionId), { signal })).data;
  },
  async create(input: PromotionWrite): Promise<Promotion> {
    return (await apiClient.post<Promotion>(endpoints.promotionsV1.adminList, input)).data;
  },
  async replace(promotionId: string, input: PromotionWrite): Promise<Promotion> {
    return (await apiClient.put<Promotion>(endpoints.promotionsV1.adminDetail(promotionId), input)).data;
  },
  //-------end-promotions----//

  //--------promotion-groups----//
  async listGroups(params: ListPromotionGroupsParams = {}, signal?: AbortSignal): Promise<PromotionGroupsPage> {
    return (
      await apiClient.get<PromotionGroupsPage>(endpoints.promotionsV1.adminGroups, {
        params: { page: params.page ?? 1, size: params.size ?? 50 },
        signal,
      })
    ).data;
  },
  async createGroup(input: PromotionGroupWrite): Promise<PromotionGroup> {
    return (await apiClient.post<PromotionGroup>(endpoints.promotionsV1.adminGroups, input)).data;
  },
  async replaceGroup(groupId: string, input: PromotionGroupWrite): Promise<PromotionGroup> {
    return (await apiClient.put<PromotionGroup>(endpoints.promotionsV1.adminGroup(groupId), input)).data;
  },
  //-------end-promotion-groups----//
};
