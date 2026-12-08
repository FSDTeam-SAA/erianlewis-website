import { cache } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { OwnerProfilePage, OwnerProfileUnavailable } from "@/components/shared/OwnerProfilePage";
import { fetchPublicProfile, OWNER_ROLE_LABELS, profilePath, type PublicProfile, type PublicProfileRole } from "@/lib/publicProfiles";
import { createMetadata } from "@/lib/seo";

type LoadResult = { profile: PublicProfile | null; failed: boolean };

/** One request per page render (shared by generateMetadata and the page). */
const loadProfile = cache(async (slug: string): Promise<LoadResult> => {
  try {
    return { profile: await fetchPublicProfile(slug, { signal: AbortSignal.timeout(8000) }), failed: false };
  } catch {
    return { profile: null, failed: true };
  }
});

const basePath = (role: PublicProfileRole) => (role === "AGENCY" ? "/agencies" : "/agents");

export async function profileMetadata(role: PublicProfileRole, slug: string): Promise<Metadata> {
  const { profile } = await loadProfile(slug);
  if (!profile) {
    return createMetadata({
      title: `${OWNER_ROLE_LABELS[role]} profile`,
      description: "Agency and agent profiles on Alora.",
      path: `${basePath(role)}/${slug}`,
      noIndex: true,
    });
  }
  const label = OWNER_ROLE_LABELS[profile.role];
  const summary = profile.bio?.replace(/\s+/g, " ").trim();
  return createMetadata({
    title: `${profile.name} | ${label}`,
    description:
      summary && summary.length > 20
        ? summary.slice(0, 155)
        : `${profile.name} is ${role === "AGENCY" ? "an agency" : "an agent"} on Alora. See their rentals and properties for sale.`,
    path: profilePath(profile) || `${basePath(role)}/${slug}`,
    keywords: [profile.name, `${profile.name} listings`, `Alora ${label.toLowerCase()}`],
  });
}

export async function ProfileRoute({ role, slug }: { role: PublicProfileRole; slug: string }) {
  const { profile, failed } = await loadProfile(slug);
  if (failed) return <OwnerProfileUnavailable role={role} />;
  if (!profile) notFound();
  // /agents/<agency-slug> (or the other way round): send to the right page.
  if (profile.role !== role) redirect(profilePath(profile) || basePath(role));
  return <OwnerProfilePage profile={profile} />;
}
