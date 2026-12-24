import type { Metadata } from "next";

import { NewTermsWorkspace } from "./_components/new-terms-workspace";

export const metadata: Metadata = {
  title: "New terms version | Manisa Travel Admin",
  description: "Write a new version of the terms and conditions.",
  alternates: {
    canonical: "/dashboard/settings/terms/new",
  },
};

/** `from` is the id of the version whose text the new one starts from. */
export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string | string[] }> }) {
  const { from } = await searchParams;
  return <NewTermsWorkspace sourceId={typeof from === "string" && from ? from : null} />;
}
