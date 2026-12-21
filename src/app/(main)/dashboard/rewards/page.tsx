import type { Metadata } from "next";

import { RewardsWorkspace } from "./_components/rewards-workspace";

export const metadata: Metadata = {
  title: "Rewards | Manisa Travel Admin",
  description: "Configure wallet reward rules.",
  alternates: {
    canonical: "/dashboard/rewards",
  },
};

export default function Page() {
  return <RewardsWorkspace />;
}
