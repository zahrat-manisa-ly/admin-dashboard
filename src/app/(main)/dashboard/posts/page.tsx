import type { Metadata } from "next";

import { PostsWorkspace } from "./_components/posts-workspace";

export const metadata: Metadata = {
  title: "Posts | Manisa Travel Admin",
  description: "Write, edit, and delete the posts shown to customers.",
  alternates: {
    canonical: "/dashboard/posts",
  },
};

export default function Page() {
  return <PostsWorkspace />;
}
