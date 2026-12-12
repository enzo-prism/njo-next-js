import type { MetadataRoute } from "next";
import { INDEXABLE_STATIC_SITE_PATHS } from "@/config/routes";
import { buildResourceArticlePath, resourceArticles } from "@/data/resource-articles";
import { buildCommunityPostPath, communityPosts } from "@/data/community-posts";
import { buildCanonicalUrl } from "@/seo/canonical";

function parseLastModified(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed;
}

export function buildSitemapEntries(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = INDEXABLE_STATIC_SITE_PATHS.map((path) => ({
    url: buildCanonicalUrl(path),
    ...(["/", "/testimonials"].includes(path)
      ? { lastModified: new Date("2026-12-11T00:00:00Z") }
      : path === "/books"
        ? { lastModified: new Date("2026-12-10T00:00:00Z") }
        : path === "/michael-njo-dds"
          ? { lastModified: new Date("2026-12-08T05:10:00Z") }
          : path === "/resources"
            ? { lastModified: new Date("2026-11-30T00:00:00Z") }
            : {}),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));

  const resourceArticleEntries: MetadataRoute.Sitemap = resourceArticles.map((article) => ({
    url: buildCanonicalUrl(buildResourceArticlePath(article.slug)),
    lastModified: parseLastModified(article.updatedAt || article.publishedAt),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  const communityPostEntries: MetadataRoute.Sitemap = communityPosts.map((post) => ({
    url: buildCanonicalUrl(buildCommunityPostPath(post.slug)),
    lastModified: parseLastModified(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...resourceArticleEntries, ...communityPostEntries];
}
