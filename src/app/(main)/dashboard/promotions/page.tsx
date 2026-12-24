import type { Metadata } from "next";

import { PromotionsWorkspace } from "./_components/promotions-workspace";

export const metadata: Metadata = {
  title: "Promotions | Manisa Travel Admin",
  description: "Manage discounts, coupons, and the customer groups they target.",
  alternates: {
    canonical: "/dashboard/promotions",
  },
};

export default function Page() {
  return <PromotionsWorkspace />;
}
