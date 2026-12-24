import type { Page } from "@/lib/api/types/users";

/** Contracts for public posts and the Admin posts tag. Post comments are left out on purpose: the backend is removing them. */

//--------posts----//
/** Item inside GET /api/v1/posts, and the response of the detail, create, and update endpoints. */
export interface Post {
  id: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export type PostsPage = Page<Post>;

/** GET /api/v1/posts */
export interface ListPostsParams {
  page?: number;
  size?: number;
}

/** POST /api/v1/admin/posts. `title` allows 1 to 255 characters and `body` 1 to 100000. */
export interface CreatePostRequest {
  title: string;
  body: string;
}

/** PATCH /api/v1/admin/posts/{post_id}. Send only the fields that changed. */
export type UpdatePostRequest = Partial<CreatePostRequest>;
//-------end-posts----//
