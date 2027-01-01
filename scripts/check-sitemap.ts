import assert from "node:assert/strict";
import { INDEXABLE_STATIC_SITE_PATHS, NOINDEX_STATIC_SITE_PATHS } from "@/config/routes";
import { buildResourceArticlePath, resourceArticles } from "@/data/resource-articles";
import { buildCommunityPostPath, communityPosts } from "@/data/community-posts";
import { testimonialPages } from "@/data/testimonials";
import { buildCanonicalUrl } from "@/seo/canonical";
import { buildSitemapEntries } from "@/seo/sitemap-data";

const entries = buildSitemapEntries();
const urls = new Set(entries.map((item) => item.url));

for (const path of INDEXABLE_STATIC_SITE_PATHS) {
  assert.ok(urls.has(buildCanonicalUrl(path)), `Missing static sitemap URL: ${path}`);
}

// The latest holiday greeting appears on the homepage and in the profile's News tab.
const greeting = communityPosts.find((post) => post.slug === "happy-new-year-2027");
assert.ok(greeting);
for (const path of ["/", "/michael-njo-dds"]) {
  const entry = entries.find((item) => item.url === buildCanonicalUrl(path));
  assert.ok(
    entry?.lastModified && new Date(entry.lastModified) >= new Date(greeting.publishedAt),
    `Sitemap date for ${path} predates the featured greeting`,
  );
}

for (const path of NOINDEX_STATIC_SITE_PATHS) {
  assert.ok(!urls.has(buildCanonicalUrl(path)), `Noindex campaign route should not appear in sitemap: ${path}`);
}

assert.ok(!urls.has(buildCanonicalUrl("/contact/success")), "contact/success should not be indexed");

for (const testimonial of testimonialPages) {
  const detailUrl = buildCanonicalUrl(`/testimonials/${testimonial.slug}`);
  assert.ok(!urls.has(detailUrl), `Noindex testimonial detail should not appear in sitemap: ${detailUrl}`);
}

for (const article of resourceArticles) {
  const detailUrl = buildCanonicalUrl(buildResourceArticlePath(article.slug));
  assert.ok(urls.has(detailUrl), `Missing resource article URL: ${detailUrl}`);
}

for (const post of communityPosts) {
  const detailUrl = buildCanonicalUrl(buildCommunityPostPath(post.slug));
  assert.ok(urls.has(detailUrl), `Missing community post URL: ${detailUrl}`);
}

assert.equal(
  entries.length,
  INDEXABLE_STATIC_SITE_PATHS.length + resourceArticles.length + communityPosts.length,
  "Unexpected sitemap entry count",
);

console.log(`Sitemap assertions passed with ${entries.length} total URLs.`);
