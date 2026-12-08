"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, ExternalLink, Home, MapPin, TriangleAlert } from "lucide-react";
import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";
import { OwnerAvatar } from "@/components/shared/ListedByCard";
import { PropertyCard, PropertyCardSkeleton } from "@/components/shared/PropertyCard";
import { ScheduleViewingModal } from "@/components/shared/ScheduleViewingModal";
import { useCurrencyPreference } from "@/lib/hooks/useCurrencyPreference";
import { normalizeProperty, type RentalPropertyApiItem } from "@/lib/propertyCards";
import { OWNER_ROLE_LABELS, profilePath, safeExternalUrl, type PublicProfile } from "@/lib/publicProfiles";

type ListingType = "rent" | "buy";
const PREVIEW_LIMIT = 6;

interface ListingsResponse {
  properties: RentalPropertyApiItem[];
  paginationInfo?: { totalData?: number };
}

const fetchOwnerListings = async (slug: string, listingType: ListingType) => {
  const query = new URLSearchParams({ owner: slug, listingType, page: "1", limit: String(PREVIEW_LIMIT) });
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/rental-properties?${query.toString()}`, {
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.status) {
    throw new Error(payload?.message || "Couldn't load listings");
  }
  return payload.data as ListingsResponse;
};

function ListingsSection({ slug, listingType, ownerName }: { slug: string; listingType: ListingType; ownerName: string }) {
  const { selectedCurrency, rates } = useCurrencyPreference();
  const [scheduleFor, setScheduleFor] = useState<{ id: string; title: string } | null>(null);
  const query = useQuery({
    queryKey: ["owner-listings", slug, listingType],
    queryFn: () => fetchOwnerListings(slug, listingType),
  });
  const cards = useMemo(
    () => (query.data?.properties || []).map((item) => normalizeProperty(item, selectedCurrency, rates)),
    [query.data?.properties, rates, selectedCurrency],
  );
  const total = query.data?.paginationInfo?.totalData ?? cards.length;
  const title = listingType === "rent" ? "Rentals" : "For sale";
  const seeAllHref = `${listingType === "rent" ? "/rentals" : "/buy"}?owner=${encodeURIComponent(slug)}`;

  if (query.isLoading) {
    return (
      <section className="mt-10">
        <h2 className="mb-5 text-xl font-bold text-black">{title}</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => <PropertyCardSkeleton key={index} />)}
        </div>
      </section>
    );
  }

  if (query.isError) {
    return (
      <section className="mt-10 rounded-2xl border border-[#f3c7ba] bg-white px-5 py-6 text-sm text-[#6b7280]">
        <p className="font-semibold text-[#202124]">Couldn&apos;t load {title.toLowerCase()}</p>
        <button type="button" onClick={() => query.refetch()} className="mt-2 font-semibold text-[#f6855c] underline underline-offset-2">
          Try again
        </button>
      </section>
    );
  }

  if (!cards.length) return null;

  return (
    <section className="mt-10" aria-label={`${title} by ${ownerName}`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold text-black">
          {title} <span className="text-base font-semibold text-[#9aa3b2]">({total})</span>
        </h2>
        {total > cards.length ? (
          <Link href={seeAllHref} className="inline-flex items-center gap-1 text-sm font-semibold text-[#2f6f9f] hover:underline">
            See all {total} <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <PropertyCard
            key={card.id}
            {...card}
            onScheduleViewing={listingType === "rent" ? (id) => setScheduleFor({ id, title: card.title }) : undefined}
          />
        ))}
      </div>
      <ScheduleViewingModal
        isOpen={Boolean(scheduleFor)}
        onClose={() => setScheduleFor(null)}
        propertyId={scheduleFor?.id || ""}
        propertyTitle={scheduleFor?.title}
      />
    </section>
  );
}

function EmptyListings({ slug }: { slug: string }) {
  const rent = useQuery({ queryKey: ["owner-listings", slug, "rent"], queryFn: () => fetchOwnerListings(slug, "rent") });
  const buy = useQuery({ queryKey: ["owner-listings", slug, "buy"], queryFn: () => fetchOwnerListings(slug, "buy") });
  if (rent.isLoading || buy.isLoading || rent.isError || buy.isError) return null;
  if ((rent.data?.properties.length || 0) + (buy.data?.properties.length || 0) > 0) return null;
  return (
    <div className="mt-10 rounded-[24px] border border-[#e6e6eb] bg-white px-6 py-12 text-center">
      <Home className="mx-auto mb-3 h-8 w-8 text-[#9aa3b2]" />
      <p className="text-base font-semibold text-black">No listings right now</p>
      <p className="mt-1 text-sm text-[#6b7280]">Check back soon, or browse all properties.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/rentals" className="inline-flex h-10 items-center rounded-xl border border-[#d1d5db] px-4 text-sm font-semibold text-[#374151] hover:bg-[#f9fafb]">Rentals</Link>
        <Link href="/buy" className="inline-flex h-10 items-center rounded-xl border border-[#d1d5db] px-4 text-sm font-semibold text-[#374151] hover:bg-[#f9fafb]">Buy</Link>
      </div>
    </div>
  );
}

/** Public page of an agency or agent: details, website link, agents (for an agency) and listings. */
export function OwnerProfilePage({ profile }: { profile: PublicProfile }) {
  const website = safeExternalUrl(profile.websiteUrl);
  const agencyHref = profile.agency ? profilePath({ role: "AGENCY", slug: profile.agency.slug }) : null;
  const directoryHref = profile.role === "AGENCY" ? "/agencies" : "/agents";
  const islands = profile.islands || [];
  const agents = profile.agents || [];

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f8fb]">
      <Navbar variant="solid" />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Link href={directoryHref} className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b5563] hover:text-black">
          <ArrowLeft className="h-4 w-4" />
          All {profile.role === "AGENCY" ? "agencies" : "agents"}
        </Link>

        <section className="rounded-[24px] border border-[#e6e6eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <OwnerAvatar name={profile.name} logo={profile.logo || profile.profileImage} size={80} />
            <div className="min-w-0 flex-1">
              <h1 className="break-words text-2xl font-bold text-black sm:text-[28px]">{profile.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#6b7280]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-1 text-xs font-semibold text-[#374151]">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#4E8BE3]" />
                  {OWNER_ROLE_LABELS[profile.role]}
                </span>
                {profile.badge ? (
                  <span className="rounded-full bg-[#eef6fb] px-2.5 py-1 text-xs font-semibold text-[#2f6f9f]">{profile.badge}</span>
                ) : null}
                <span className="text-xs font-medium">
                  {profile.listingCount ?? 0} active listing{profile.listingCount === 1 ? "" : "s"}
                </span>
              </div>

              {profile.agency ? (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-[#6b7280]">
                  <Building2 className="h-4 w-4 shrink-0 text-[#9aa3b2]" />
                  <span>
                    Agent at{" "}
                    {agencyHref ? (
                      <Link href={agencyHref} className="font-semibold text-[#2f6f9f] hover:underline">{profile.agency.name}</Link>
                    ) : (
                      <span className="font-semibold text-[#202124]">{profile.agency.name}</span>
                    )}
                  </span>
                </p>
              ) : null}

              {islands.length ? (
                <p className="mt-2 flex items-start gap-1.5 text-sm text-[#6b7280]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9aa3b2]" />
                  <span>{islands.map((island) => island.name).join(", ")}</span>
                </p>
              ) : null}

              {profile.bio ? (
                <p className="mt-4 max-w-3xl whitespace-pre-line break-words text-[15px] leading-relaxed text-[#4b5563]">{profile.bio}</p>
              ) : null}

              {website ? (
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#d1d5db] px-4 text-sm font-semibold text-[#374151] transition-colors hover:bg-[#f9fafb]"
                >
                  Visit website <ExternalLink className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>
        </section>

        {profile.role === "AGENCY" && agents.length ? (
          <section className="mt-10">
            <h2 className="mb-5 text-xl font-bold text-black">
              Agents <span className="text-base font-semibold text-[#9aa3b2]">({agents.length})</span>
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <Link
                  key={agent._id}
                  href={profilePath({ role: "AGENT", slug: agent.slug }) || "/agents"}
                  className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#e6e6eb] bg-white p-4 transition-shadow hover:shadow-md"
                >
                  <OwnerAvatar name={agent.name} logo={agent.logo || agent.profileImage} size={44} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-black">{agent.name}</p>
                    <p className="text-xs text-[#6b7280]">
                      {agent.listingCount ?? 0} active listing{agent.listingCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <ListingsSection slug={profile.slug} listingType="rent" ownerName={profile.name} />
        <ListingsSection slug={profile.slug} listingType="buy" ownerName={profile.name} />
        <EmptyListings slug={profile.slug} />
      </div>

      <Footer />
    </main>
  );
}

export function OwnerProfileUnavailable({ role }: { role: "AGENCY" | "AGENT" }) {
  return (
    <main className="flex min-h-screen flex-col bg-[#f7f8fb]">
      <Navbar variant="solid" />
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center sm:px-6">
        <TriangleAlert className="mx-auto mb-4 h-10 w-10 text-[#f6855c]" />
        <h1 className="text-xl font-bold text-black">We couldn&apos;t load this profile</h1>
        <p className="mt-2 text-sm text-[#6b7280]">Please try again in a moment.</p>
        <Link
          href={role === "AGENCY" ? "/agencies" : "/agents"}
          className="mt-6 inline-flex h-11 items-center rounded-xl border border-[#d1d5db] px-5 text-sm font-semibold text-[#374151] hover:bg-[#f9fafb]"
        >
          All {role === "AGENCY" ? "agencies" : "agents"}
        </Link>
      </div>
      <Footer />
    </main>
  );
}
