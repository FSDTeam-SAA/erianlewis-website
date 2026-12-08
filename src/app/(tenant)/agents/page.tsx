import type { Metadata } from "next";
import { ProfileDirectoryPage } from "@/components/shared/ProfileDirectoryPage";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Real Estate Agents",
  description: "Browse real estate agents on Alora and see their rentals and properties for sale.",
  path: "/agents",
  keywords: ["real estate agents", "island real estate agent", "Alora agents"],
});

export default function AgentsPage() {
  return <ProfileDirectoryPage role="AGENT" />;
}
