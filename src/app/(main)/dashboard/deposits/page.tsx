import type { Metadata } from "next";

import { DepositsWorkspace } from "./_components/deposits-workspace";

export const metadata: Metadata = {
  title: "Deposits | Manisa Travel Admin",
  description: "Review submitted wallet deposits and cash payments.",
  alternates: {
    canonical: "/dashboard/deposits",
  },
};

export default function Page() {
  return <DepositsWorkspace />;
}
