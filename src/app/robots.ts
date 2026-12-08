import type { MetadataRoute } from "next"

import { siteConfig } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/buy", "/buy/", "/rentals", "/rentals/", "/agencies", "/agencies/", "/agents", "/agents/", "/support/"],
        disallow: [
          "/account",
          "/dashboard",
          "/favorites",
          "/saved",
          "/sign-in",
          "/sign-up",
          "/forgot-password",
          "/reset-password",
          "/verify-otp",
          "/onboarding",
          "/register/",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  }
}
