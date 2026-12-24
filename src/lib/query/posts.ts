import { keepPreviousData, queryOptions } from "@tanstack/react-query";

import { postsApi } from "@/lib/api/services/posts";
import type { ListPostsParams } from "@/lib/api/types/posts";
import { postKeys } from "@/lib/query/keys";

//--------posts----//
export function postsListQueryOptions(params: ListPostsParams = {}) {
  const page = params.page ?? 1;
  const pageSize = params.size ?? 50;

  return queryOptions({
    queryKey: postKeys.lists.list(page, pageSize),
    queryFn: ({ signal }) => postsApi.list({ page, size: pageSize }, signal),
    placeholderData: keepPreviousData,
  });
}

export function postQueryOptions(postId: string | null) {
  return queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: ({ signal }) => postsApi.get(postId ?? "", signal),
    enabled: Boolean(postId),
  });
}
//-------end-posts----//
