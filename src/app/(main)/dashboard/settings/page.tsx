import type { Metadata } from "next";

import { SettingsWorkspace } from "./_components/settings-workspace";

export const metadata: Metadata = {
  title: "Settings | Manisa Travel Admin",
  description: "Turn payment methods and wallet features on or off for all customers.",
  alternates: {
    canonical: "/dashboard/settings",
  },
};

export default function Page() {
  return <SettingsWorkspace />;
}
