import { Suspense } from "react";

import type { Metadata } from "next";

import { SettingsWorkspace } from "./_components/settings-workspace";

export const metadata: Metadata = {
  title: "Settings | Manisa Travel Admin",
  description: "Manage payment methods, service fees, terms and conditions, and rewards.",
  alternates: {
    canonical: "/dashboard/settings",
  },
};

export default function Page() {
  return (
    <Suspense>
      <SettingsWorkspace />
    </Suspense>
  );
}
