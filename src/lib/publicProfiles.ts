/** Agencies and agents have a public profile page; landlords do not. */
export type OwnerRole = "LANDLORD" | "AGENCY" | "AGENT";
export type PublicProfileRole = "AGENCY" | "AGENT";

/** The `owner` object on every listing returned by the API. */
export interface ListingOwner {
  _id: string;
  role: OwnerRole;
  name: string;
  slug: string | null;
  badge?: string;
  logo?: string;
  agency?: { _id: string; name: string; slug: string | null } | null;
}

/** GET /profiles and GET /profiles/:slug (email, phone and pricing tier are never public). */
export interface PublicProfile {
  _id: string;
  slug: string;
  role: PublicProfileRole;
  name: string;
  badge?: string;
  bio?: string;
  websiteUrl?: string;
  logo?: string;
  profileImage?: string;
  islands?: Array<{ _id: string; name: string }>;
  listingCount?: number;
  agency?: { _id: string; name: string; slug: string } | null;
  agents?: PublicProfile[];
}

export const OWNER_ROLE_LABELS: Record<OwnerRole, string> = {
  LANDLORD: "Landlord",
  AGENCY: "Agency",
  AGENT: "Agent",
};

export const profilePath = (profile: { role: string; slug?: string | null }) => {
  if (!profile.slug) return null;
  if (profile.role === "AGENCY") return `/agencies/${profile.slug}`;
  if (profile.role === "AGENT") return `/agents/${profile.slug}`;
  return null;
};

/** Only http(s) links are shown (the API already enforces this; this is a second guard). */
export const safeExternalUrl = (value?: string | null) => {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
};

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";

const apiBase = () => process.env.NEXT_PUBLIC_API_BASE_URL;

export async function fetchPublicProfiles(params: { role?: PublicProfileRole; search?: string; limit?: number } = {}) {
  const query = new URLSearchParams({ limit: String(params.limit ?? 200) });
  if (params.role) query.set("role", params.role);
  if (params.search) query.set("search", params.search);
  const response = await fetch(`${apiBase()}/profiles?${query.toString()}`, { cache: "no-store" });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.status) {
    throw new Error(payload?.message || "Couldn't load agencies and agents");
  }
  return (payload.data?.profiles || []) as PublicProfile[];
}

/** Returns null when the profile does not exist (deleted, suspended or never created). */
export async function fetchPublicProfile(slug: string, init?: RequestInit) {
  const response = await fetch(`${apiBase()}/profiles/${encodeURIComponent(slug)}`, { cache: "no-store", ...init });
  if (response.status === 404) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.status) {
    throw new Error(payload?.message || "Couldn't load this profile");
  }
  return payload.data as PublicProfile;
}
