import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { CreatePostRequest, ListPostsParams, Post, PostsPage, UpdatePostRequest } from "@/lib/api/types/posts";

export const postsApi = {
  //--------posts----//
  async list(params: ListPostsParams = {}, signal?: AbortSignal): Promise<PostsPage> {
    return (
      await apiClient.get<PostsPage>(endpoints.postsV1.list, {
        params: { page: params.page ?? 1, size: params.size ?? 50 },
        signal,
      })
    ).data;
  },
  async get(postId: string, signal?: AbortSignal): Promise<Post> {
    return (await apiClient.get<Post>(endpoints.postsV1.detail(postId), { signal })).data;
  },
  async create(input: CreatePostRequest): Promise<Post> {
    return (await apiClient.post<Post>(endpoints.postsV1.adminList, input)).data;
  },
  async update(postId: string, input: UpdatePostRequest): Promise<Post> {
    return (await apiClient.patch<Post>(endpoints.postsV1.adminDetail(postId), input)).data;
  },
  async remove(postId: string): Promise<void> {
    await apiClient.delete(endpoints.postsV1.adminDetail(postId));
  },
  //-------end-posts----//
};
