"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, MapPin, RefreshCw, Search, TriangleAlert } from "lucide-react";
import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";
import { OwnerAvatar } from "@/components/shared/ListedByCard";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPublicProfiles, profilePath, type PublicProfileRole } from "@/lib/publicProfiles";

const COPY: Record<PublicProfileRole, { title: string; intro: string; empty: string; plural: string }> = {
  AGENCY: {
    title: "Agencies",
    intro: "Real estate agencies listing homes, rentals and land on Alora.",
    empty: "No agencies yet.",
    plural: "agencies",
  },
  AGENT: {
    title: "Agents",
    intro: "Independent and agency agents listing properties on Alora.",
    empty: "No agents yet.",
    plural: "agents",
  },
};

/** /agencies and /agents: every public agency or agent, with a quick name filter. */
export function ProfileDirectoryPage({ role }: { role: PublicProfileRole }) {
  const copy = COPY[role];
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: ["public-profiles", role],
    queryFn: () => fetchPublicProfiles({ role }),
  });

  const profiles = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = query.data || [];
    if (!term) return list;
    return list.filter((profile) =>
      [profile.name, profile.badge, profile.agency?.name, ...(profile.islands || []).map((island) => island.name)]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [query.data, search]);

  return (
    <main className="flex min-h-screen flex-col bg-[#f7f8fb]">
      <Navbar variant="solid" />

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-xl border border-[#e5e7eb] bg-white p-1 text-sm font-semibold">
              {(["AGENCY", "AGENT"] as const).map((item) => (
                <Link
                  key={item}
                  href={item === "AGENCY" ? "/agencies" : "/agents"}
                  aria-current={item === role ? "page" : undefined}
                  className={`rounded-lg px-4 py-1.5 transition-colors ${item === role ? "bg-[#202124] text-white" : "text-[#4b5563] hover:bg-[#f3f4f6]"}`}
                >
                  {COPY[item].title}
                </Link>
              ))}
            </div>
            <h1 className="text-[24px] font-bold text-black">{copy.title}</h1>
            <p className="mt-1 text-sm text-[#6b7280]">{copy.intro}</p>
          </div>
          <label className="flex w-full items-center gap-2 rounded-xl border border-[#dfe5ec] bg-white px-4 py-3 focus-within:border-[#8BCCE6] md:w-80">
            <Search className="h-4 w-4 shrink-0 text-[#9aa3b2]" />
            <span className="sr-only">Search {copy.plural}</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name or island"
              className="w-full min-w-0 bg-transparent text-sm text-[#202124] outline-none placeholder:text-[#9aa3b2]"
            />
          </label>
        </div>

        {query.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : query.isError ? (
          <div className="rounded-[24px] border border-[#f3c7ba] bg-white px-6 py-12 text-center">
            <TriangleAlert className="mx-auto mb-3 h-8 w-8 text-[#f6855c]" />
            <p className="font-semibold text-black">Couldn&apos;t load {copy.plural}</p>
            <button
              type="button"
              onClick={() => query.refetch()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-[#202124] px-4 text-sm font-semibold text-white"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        ) : profiles.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((profile) => {
              const islands = profile.islands || [];
              return (
                <Link
                  key={profile._id}
                  href={profilePath(profile) || "/"}
                  className="flex min-w-0 gap-4 rounded-2xl border border-[#e6e6eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <OwnerAvatar name={profile.name} logo={profile.logo || profile.profileImage} size={56} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-bold text-black">{profile.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#6b7280]">
                      {profile.badge ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6fb] px-2 py-0.5 font-semibold text-[#2f6f9f]">
                          <BadgeCheck className="h-3 w-3" /> {profile.badge}
                        </span>
                      ) : null}
                      <span>
                        {profile.listingCount ?? 0} listing{profile.listingCount === 1 ? "" : "s"}
                      </span>
                    </div>
                    {profile.agency ? (
                      <p className="mt-1 truncate text-xs text-[#6b7280]">Agent at {profile.agency.name}</p>
                    ) : null}
                    {islands.length ? (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-[#6b7280]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9aa3b2]" />
                        <span className="truncate">
                          {islands.slice(0, 2).map((island) => island.name).join(", ")}
                          {islands.length > 2 ? ` +${islands.length - 2}` : ""}
                        </span>
                      </p>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[24px] border border-[#e6e6eb] bg-white px-6 py-12 text-center text-sm text-[#6b7280]">
            {search ? `No ${copy.plural} match “${search}”.` : copy.empty}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
