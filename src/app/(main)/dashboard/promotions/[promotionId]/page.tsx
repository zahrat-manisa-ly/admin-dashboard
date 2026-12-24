import type { Metadata } from "next";

import { PromotionDetailsWorkspace } from "../_components/promotion-details-workspace";

export const metadata: Metadata = {
  title: "Promotion details | Manisa Travel Admin",
  description: "Usage, conditions, and audience of a promotion.",
};

export default async function Page({ params }: PageProps<"/dashboard/promotions/[promotionId]">) {
  const { promotionId } = await params;

  return <PromotionDetailsWorkspace promotionId={promotionId} />;
}
