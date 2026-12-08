import type { MetadataRoute } from "next"

import { fetchPublicProfiles, profilePath } from "@/lib/publicProfiles"
import { absoluteUrl } from "@/lib/seo"

// Built on request (the profile list is read live), so new agency / agent profiles appear without a deploy.
/** Public agency and agent pages. If the API is unreachable the static pages are still listed. */
const profileEntries = async (): Promise<MetadataRoute.Sitemap> => {
  try {
    const profiles = await fetchPublicProfiles({ limit: 200 })
    return profiles.flatMap((profile) => {
      const path = profilePath(profile)
      return path
        ? [{ url: absoluteUrl(path), lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.6 }]
        : []
    })
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/rentals"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/rentals/map"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/buy"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/buy/map"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/agencies"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/agents"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...(await profileEntries()),
    {
      url: absoluteUrl("/support/contact"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absoluteUrl("/support/terms"),
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absoluteUrl("/support/privacy"),
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ]
}
