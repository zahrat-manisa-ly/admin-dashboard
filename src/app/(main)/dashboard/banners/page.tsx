import type { Metadata } from "next";

import { BannersWorkspace } from "./_components/banners-workspace";

export const metadata: Metadata = {
  title: "Banners | Manisa Travel Admin",
  description: "Upload, order, and remove the banners shown on the landing page.",
  alternates: {
    canonical: "/dashboard/banners",
  },
};

export default function Page() {
  return <BannersWorkspace />;
}
