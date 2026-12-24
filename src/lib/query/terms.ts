import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { termsApi } from "@/lib/api/services/terms";
import type { ListTermsParams } from "@/lib/api/types/terms";
import { termsKeys } from "@/lib/query/keys";

//--------terms----//
export function termsListQueryOptions(params: ListTermsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;

  return queryOptions({
    queryKey: termsKeys.lists.list(page, pageSize),
    queryFn: ({ signal }) => termsApi.list({ page, size: pageSize }, signal),
    placeholderData: keepPreviousData,
  });
}

export function termsVersionQueryOptions(termsId: string | null) {
  return queryOptions({
    queryKey: termsKeys.detail(termsId),
    queryFn: ({ signal }) => termsApi.get(termsId ?? "", signal),
    enabled: Boolean(termsId),
  });
}
//-------end-terms----//
