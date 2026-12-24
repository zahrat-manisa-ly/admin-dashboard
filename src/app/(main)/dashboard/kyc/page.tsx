import type { Metadata } from "next";

import { KycWorkspace } from "./_components/kyc-workspace";

export const metadata: Metadata = {
  title: "Identity verification | Manisa Travel Admin",
  description: "Check customer identity documents and approve or reject each request.",
  alternates: {
    canonical: "/dashboard/kyc",
  },
};

export default function Page() {
  return <KycWorkspace />;
}
