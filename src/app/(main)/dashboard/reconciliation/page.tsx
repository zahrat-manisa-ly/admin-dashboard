import type { Metadata } from "next";

import { ReconciliationWorkspace } from "./_components/reconciliation-workspace";

export const metadata: Metadata = {
  title: "Reconciliation | Manisa Travel Admin",
  description: "Create and review T-Lync reconciliation reports.",
  alternates: {
    canonical: "/dashboard/reconciliation",
  },
};

export default function Page() {
  return <ReconciliationWorkspace />;
}
