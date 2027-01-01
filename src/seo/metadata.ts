import type { Metadata } from "next";
import { isPreviewSite, SOCIAL_SHARE_IMAGE } from "@/config/site";
import { getResourceArticleByPath } from "@/data/resource-articles";
import { getCommunityPostByPath, getCommunityPostCategory, getCommunityPostUpdatedAt } from "@/data/community-posts";
import { testimonialPages } from "@/data/testimonials";
import { LEGACY_TESTIMONIAL_SLUGS, NOINDEX_STATIC_SITE_PATHS } from "@/config/routes";
import { buildCanonicalUrl, normalizePathname } from "@/seo/canonical";

const OG_IMAGE = SOCIAL_SHARE_IMAGE;

function getRouteOpenGraphImage(
  resourceArticle: ReturnType<typeof getResourceArticleByPath>,
  communityPost?: ReturnType<typeof getCommunityPostByPath>,
) {
  if (communityPost?.socialImage) {
    const src = communityPost.socialImage.src;
    const cacheVersion = communityPost.socialImage.cacheVersion;
    return {
      url: cacheVersion ? `${buildCanonicalUrl(src)}?v=${cacheVersion}` : src,
      width: communityPost.socialImage.width,
      height: communityPost.socialImage.height,
      type: "image/jpeg",
      alt: communityPost.socialImage.alt,
    } as const;
  }

  if (communityPost?.image) {
    return {
      url: communityPost.image.src,
      width: communityPost.image.width,
      height: communityPost.image.height,
      alt: communityPost.image.alt,
    } as const;
  }

  if (!resourceArticle?.bookLaunch) return OG_IMAGE;

  return {
    url: resourceArticle.bookLaunch.socialImagePath,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: `${resourceArticle.bookLaunch.title}: ${resourceArticle.bookLaunch.subtitle}`,
  } as const;
}

const testimonialAuthorCounts = (() => {
  const counts = new Map<string, number>();
  for (const testimonial of testimonialPages) {
    counts.set(testimonial.author, (counts.get(testimonial.author) || 0) + 1);
  }
  return counts;
})();

function resolveTestimonialSlug(slug: string) {
  return LEGACY_TESTIMONIAL_SLUGS[slug] || slug;
}

function getTestimonialBySlug(slug: string) {
  const normalizedSlug = resolveTestimonialSlug(slug);
  return testimonialPages.find((item) => item.slug === normalizedSlug);
}

function getTestimonialTitleSuffix(slug: string, author: string): string {
  const count = testimonialAuthorCounts.get(author) || 0;
  if (count <= 1) return "";
  const match = slug.match(/-(\d+)$/);
  if (!match) return "";
  return ` (${match[1]})`;
}

function buildTestimonialMetaExcerpt(quote: string, maxLength = 155): string {
  const cleaned = quote.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

function getTestimonialContext(pathname: string) {
  const normalizedPath = normalizePathname(pathname);
  if (!normalizedPath.startsWith("/testimonials/")) return null;

  const requestedSlug = normalizedPath.replace("/testimonials/", "");
  if (!requestedSlug) return null;

  const slug = resolveTestimonialSlug(requestedSlug);
  const testimonial = getTestimonialBySlug(slug);
  if (!testimonial) return null;

  return { requestedSlug, slug, testimonial };
}

function buildTestimonialMetaDescription({
  quote,
  author,
  suffix,
  maxLength = 155,
}: {
  quote: string;
  author: string;
  suffix: string;
  maxLength?: number;
}) {
  const authorLabel = `${author}${suffix}`;
  const prefix = `Testimonial from ${authorLabel} for Michael Njo DDS. `;

  if (prefix.length >= maxLength) {
    return `${prefix.slice(0, maxLength - 1).trimEnd()}…`;
  }

  const excerpt = buildTestimonialMetaExcerpt(quote, maxLength - prefix.length);
  return `${prefix}${excerpt}`;
}

export function buildPageTitle(pathname: string): string {
  const normalizedPath = normalizePathname(pathname);
  const resourceArticle = getResourceArticleByPath(normalizedPath);
  const communityPost = getCommunityPostByPath(normalizedPath);

  if (resourceArticle) {
    return resourceArticle.metaTitle;
  }

  if (communityPost) return `${communityPost.title} | Michael Njo, DDS`;

  if (normalizedPath.startsWith("/testimonials/")) {
    const context = getTestimonialContext(normalizedPath);
    if (context) {
      const suffix = getTestimonialTitleSuffix(context.slug, context.testimonial.author);
      return `Testimonial from ${context.testimonial.author}${suffix} | Michael Njo DDS`;
    }
    return "Testimonials | Michael Njo DDS";
  }

  switch (normalizedPath) {
    case "/":
      return "Michael Njo, DDS | Dental Practice Transition Consulting";
    case "/about":
    case "/michael-njo-dds":
      return "Michael Njo DDS | Practice Transitions Consultant";
    case "/phillips-event":
      return "Phillips Event Follow-Up | Michael Njo DDS";
    case "/dr-michael-njo-interview":
      return "Dr. Michael Njo Interview | Dental Practice Transitions & Consulting";
    case "/navigating-dental-insurance-podcast":
      return "The Right Way to Go Out of Network | Navigating Dental Insurance Podcast";
    case "/dr-michael-neal-interview":
      return "Dr. Michael Neal Interview | Dental Strategies";
    case "/testimonials":
      return "Testimonials for Michael Njo, DDS | Dental Strategies";
    case "/resources":
      return "Dental Practice Transition Resources | Michael Njo, DDS";
    case "/books":
      return "Dental Practice Transitions Handbook & Books | Michael Njo, DDS";
    case "/dentalflix":
      return "DentalFlix Referral Offer | Michael Njo, DDS";
    case "/contact":
      return "Contact Michael Njo, DDS | Dental Strategies";
    case "/contact/success":
      return "Message Sent | Michael Njo, DDS";
    case "/privacy":
      return "Privacy Policy | Michael Njo, DDS";
    case "/terms":
      return "Terms of Use | Michael Njo, DDS";
    default:
      return "Michael Njo, DDS | Dental Strategies";
  }
}

export function buildPageDescription(pathname: string): string {
  const normalizedPath = normalizePathname(pathname);
  const resourceArticle = getResourceArticleByPath(normalizedPath);
  const communityPost = getCommunityPostByPath(normalizedPath);

  if (resourceArticle) {
    return resourceArticle.description;
  }

  if (communityPost) return communityPost.description;

  if (normalizedPath.startsWith("/testimonials/")) {
    const context = getTestimonialContext(normalizedPath);
    if (context) {
      const suffix = getTestimonialTitleSuffix(context.slug, context.testimonial.author);
      return buildTestimonialMetaDescription({
        quote: context.testimonial.quote,
        author: context.testimonial.author,
        suffix,
      });
    }
    return "Read client testimonials for Michael Njo DDS and Dental Strategies Consulting.";
  }

  switch (normalizedPath) {
    case "/":
      return "Dr. Michael Njo of Dental Strategies guides dentists through practice transitions, valuations and ownership. Author of the Dental Practice Transitions Handbook.";
    case "/contact":
      return "Contact Michael Njo, DDS for consulting, coaching, or speaking inquiries. Send a message to Dental Strategies and receive a personal response.";
    case "/about":
    case "/michael-njo-dds":
      return "Learn about Michael Njo DDS, dental transitions consultant, author, and residency speaker helping dentists with growth, leadership, and ownership changes.";
    case "/dr-michael-njo-interview":
      return "Watch Dr. Michael Njo discuss his journey from private practice to building Dental Strategies through transitions, management, and legal guidance.";
    case "/navigating-dental-insurance-podcast":
      return "Hear Dr. Michael Njo as a guest on The Navigating Dental Insurance Podcast with Ben Tuinei and Jordon Comstock. Episode: The Right Way to Go Out of Network, published July 24, 2026.";
    case "/testimonials":
      return "Read testimonials from dentists and healthcare professionals who have worked with Michael Njo, DDS through Dental Strategies and Practice Transitions Institute.";
    case "/resources":
      return "Access Dental Practice Transitions Handbook, Practice Transitions Institute, and recommendations from Dr. Njo’s network to support your dental career and practice.";
    case "/books":
      return "Dr. Michael Njo's Dental Practice Transitions Handbook, Second Edition: out now on Kindle after reaching #1 Best Seller in Dentistry. Compare both editions.";
    case "/phillips-event":
      return "Continue the conversation after a Phillips-supported presentation with Michael Njo, DDS about dental practice growth, valuation, and transitions.";
    case "/dentalflix":
      return "Ask Michael Njo, DDS whether the DentalFlix $500 referral promotion is currently available for the advisory service you are considering.";
    case "/dr-michael-neal-interview":
      return "Watch the Dr. Michael Neal interview, then read how these lessons connect to Dr. Michael Njo's practice transition work.";
    case "/contact/success":
      return "Confirmation that your message was sent to Michael Njo, DDS. Dental Strategies will respond within two business days.";
    case "/privacy":
      return "Learn how Dental Strategies collects, uses, protects, and shares information submitted through michaelnjodds.com and its service providers.";
    case "/terms":
      return "Review the terms governing use of michaelnjodds.com, including educational-content, acceptable-use, and professional-advice limitations.";
    default:
      return "Dental Strategies Consulting by Dr. Michael Njo helps healthcare owners launch, grow, value, and transition practices successfully.";
  }
}

export function buildOpenGraphType(pathname: string): "website" | "article" {
  const normalizedPath = normalizePathname(pathname);
  if (normalizedPath.startsWith("/testimonials/")) return "article";
  if (getResourceArticleByPath(normalizedPath)) return "article";
  if (getCommunityPostByPath(normalizedPath)) return "article";
  return "website";
}

export function buildPageKeywords(pathname: string): string[] | undefined {
  const normalizedPath = normalizePathname(pathname);
  const resourceArticle = getResourceArticleByPath(normalizedPath);

  if (!resourceArticle) return undefined;
  return [resourceArticle.primaryKeyword, ...resourceArticle.secondaryKeywords];
}

export function buildRouteMetadata(
  pathname: string,
  options?: { previewSite?: boolean },
): Metadata {
  const normalizedPath = normalizePathname(pathname);
  const resourceArticle = getResourceArticleByPath(normalizedPath);
  const communityPost = getCommunityPostByPath(normalizedPath);
  const title = buildPageTitle(pathname);
  const description = buildPageDescription(pathname);
  const canonical = buildCanonicalUrl(pathname);
  const ogType = buildOpenGraphType(pathname);
  const keywords = buildPageKeywords(pathname);
  const ogImage = getRouteOpenGraphImage(resourceArticle, communityPost);
  const previewSite = options?.previewSite ?? isPreviewSite;
  const shouldNoIndex =
    (NOINDEX_STATIC_SITE_PATHS as readonly string[]).includes(normalizedPath) ||
    normalizedPath.startsWith("/testimonials/");

  return {
    title,
    description,
    keywords,
    authors: resourceArticle || communityPost ? [{ name: "Michael Njo, DDS" }] : undefined,
    robots: previewSite
      ? { index: false, follow: false }
      : shouldNoIndex
        ? { index: false, follow: true }
        : undefined,
    alternates: {
      canonical,
    },
    openGraph: {
      type: ogType,
      title,
      description,
      url: canonical,
      images: [ogImage],
      modifiedTime:
        resourceArticle?.updatedAt ||
        resourceArticle?.publishedAt ||
        (communityPost ? getCommunityPostUpdatedAt(communityPost) : undefined),
      authors: communityPost
        ? ["Michael Njo, DDS"]
        : resourceArticle
        ? [resourceArticle.bookLaunch?.leadAuthor || "Michael Njo, DDS"]
        : undefined,
      publishedTime: resourceArticle?.publishedAt || communityPost?.publishedAt,
      section: resourceArticle
        ? "Resources"
        : communityPost
          ? getCommunityPostCategory(communityPost)
          : undefined,
      tags: resourceArticle ? [resourceArticle.primaryKeyword, ...resourceArticle.secondaryKeywords] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}
