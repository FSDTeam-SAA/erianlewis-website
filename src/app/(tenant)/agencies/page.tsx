import type { Metadata } from "next";
import { ProfileDirectoryPage } from "@/components/shared/ProfileDirectoryPage";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Real Estate Agencies",
  description: "Browse real estate agencies on Alora and see their rentals and properties for sale.",
  path: "/agencies",
  keywords: ["real estate agencies", "island real estate agency", "Alora agencies"],
});

export default function AgenciesPage() {
  return <ProfileDirectoryPage role="AGENCY" />;
}
