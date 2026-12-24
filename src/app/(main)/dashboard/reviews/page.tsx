import type { Metadata } from "next";

import { ReviewsWorkspace } from "./_components/reviews-workspace";

export const metadata: Metadata = {
  title: "Reviews | Manisa Travel Admin",
  description: "Read customer reviews and choose which ones are public.",
  alternates: {
    canonical: "/dashboard/reviews",
  },
};

export default function Page() {
  return <ReviewsWorkspace />;
}
