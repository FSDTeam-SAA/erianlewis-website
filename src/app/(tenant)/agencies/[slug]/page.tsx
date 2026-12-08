import type { Metadata } from "next";
import { ProfileRoute, profileMetadata } from "@/lib/profilePageServer";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  return profileMetadata("AGENCY", params.slug);
}

export default function AgencyProfile({ params }: { params: { slug: string } }) {
  return <ProfileRoute role="AGENCY" slug={params.slug} />;
}
