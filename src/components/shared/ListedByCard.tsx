import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2 } from "lucide-react";
import { OWNER_ROLE_LABELS, initialsOf, profilePath, safeExternalUrl, type ListingOwner } from "@/lib/publicProfiles";

/** Logo (any http(s) host chosen by the admin) or the owner's initials. */
export function OwnerAvatar({ name, logo, size = 48 }: { name: string; logo?: string | null; size?: number }) {
  const src = safeExternalUrl(logo);
  const style = { width: size, height: size };
  if (src) {
    return (
      // Logos can live on any host the admin chose, so next/image (fixed host list) is not used here.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={`${name} logo`} style={style} className="shrink-0 rounded-xl border border-[#e6e6eb] bg-white object-contain" />
    );
  }
  return (
    <span
      style={style}
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#eef6fb] text-sm font-bold text-[#2f6f9f]"
    >
      {initialsOf(name)}
    </span>
  );
}

/** "Listed by" block on the property page: who owns the listing, with a link to their public profile. */
export function ListedByCard({ owner }: { owner: ListingOwner }) {
  const href = profilePath(owner);
  const agencyHref = owner.agency ? profilePath({ role: "AGENCY", slug: owner.agency.slug }) : null;

  return (
    <section aria-label="Listed by" className="mb-6 rounded-2xl border border-[#e6e6eb] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#9aa3b2]">Listed by</p>
      <div className="flex min-w-0 items-center gap-3">
        <OwnerAvatar name={owner.name} logo={owner.logo} />
        <div className="min-w-0">
          <p className="truncate text-[16px] font-bold text-black">{owner.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#6b7280]">
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="h-3.5 w-3.5 text-[#4E8BE3]" />
              {OWNER_ROLE_LABELS[owner.role] || "Owner"}
            </span>
            {owner.badge ? (
              <span className="rounded-full bg-[#eef6fb] px-2 py-0.5 text-[11px] font-semibold text-[#2f6f9f]">{owner.badge}</span>
            ) : null}
          </div>
        </div>
      </div>

      {owner.agency ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-[#6b7280]">
          <Building2 className="h-4 w-4 shrink-0 text-[#9aa3b2]" />
          <span className="min-w-0">
            Part of{" "}
            {agencyHref ? (
              <Link href={agencyHref} className="font-semibold text-[#2f6f9f] underline-offset-2 hover:underline">
                {owner.agency.name}
              </Link>
            ) : (
              <span className="font-semibold text-[#202124]">{owner.agency.name}</span>
            )}
          </span>
        </p>
      ) : null}

      {href ? (
        <Link
          href={href}
          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#d1d5db] text-sm font-semibold text-[#374151] transition-colors hover:bg-[#f9fafb]"
        >
          View profile and listings
          <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </section>
  );
}
