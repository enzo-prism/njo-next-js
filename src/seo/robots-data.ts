import type { MetadataRoute } from "next";
import { isPreviewSite } from "@/config/site";
import { buildCanonicalUrl } from "@/seo/canonical";

export function buildRobotsRules(previewSite = isPreviewSite): MetadataRoute.Robots {
  if (previewSite) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/private", "/_internal"],
    },
    sitemap: buildCanonicalUrl("/sitemap.xml"),
  };
}
