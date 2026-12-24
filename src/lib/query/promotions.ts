import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { promotionsApi } from "@/lib/api/services/promotions";
import type { ListPromotionGroupsParams, ListPromotionsParams } from "@/lib/api/types/promotions";
import { promotionKeys } from "@/lib/query/keys";

//--------promotions----//
export function promotionsListQueryOptions(params: ListPromotionsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;
  const kind = params.kind ?? null;

  return queryOptions({
    queryKey: promotionKeys.lists.list(page, pageSize, kind),
    queryFn: ({ signal }) => promotionsApi.list({ page, size: pageSize, kind }, signal),
    placeholderData: keepPreviousData,
  });
}

export function promotionQueryOptions(promotionId: string | null) {
  return queryOptions({
    queryKey: promotionKeys.detail(promotionId),
    queryFn: ({ signal }) => promotionsApi.get(promotionId ?? "", signal),
    enabled: Boolean(promotionId),
  });
}
//-------end-promotions----//

//--------promotion-groups----//
export function promotionGroupsQueryOptions(params: ListPromotionGroupsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;

  return queryOptions({
    queryKey: promotionKeys.groups.list(page, pageSize),
    queryFn: ({ signal }) => promotionsApi.listGroups({ page, size: pageSize }, signal),
    placeholderData: keepPreviousData,
  });
}
//-------end-promotion-groups----//
