import type { Metadata } from "next";
import { ProfileRoute, profileMetadata } from "@/lib/profilePageServer";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  return profileMetadata("AGENT", params.slug);
}

export default function AgentProfile({ params }: { params: { slug: string } }) {
  return <ProfileRoute role="AGENT" slug={params.slug} />;
}
