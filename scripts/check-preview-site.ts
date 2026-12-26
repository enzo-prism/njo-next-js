import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  isPreviewSite,
  isPreviewSiteEnv,
  PRODUCTION_SITE_URL,
  resolveCanonicalSiteUrl,
} from "@/config/site";
import { PREVIEW_FORM_NOTICE } from "@/lib/preview-leads";
import { buildCanonicalUrl } from "@/seo/canonical";
import { buildRouteMetadata } from "@/seo/metadata";
import { buildRobotsRules } from "@/seo/robots-data";

assert.equal(isPreviewSiteEnv(""), false);
assert.equal(isPreviewSiteEnv(undefined), false);
assert.equal(isPreviewSiteEnv("production"), false);
assert.equal(isPreviewSiteEnv("Production"), false);
assert.equal(isPreviewSiteEnv("staging"), false);
assert.equal(isPreviewSiteEnv("dev"), true);
assert.equal(isPreviewSiteEnv(" dev "), true);
assert.equal(isPreviewSite, false, "Parity checks run as production; SITE_ENV must be unset.");

assert.equal(
  resolveCanonicalSiteUrl({ siteEnv: "dev", siteUrl: "https://dev.michaelnjodds.com" }),
  PRODUCTION_SITE_URL,
  "Preview canonical URLs must stay on the production host.",
);
assert.equal(
  resolveCanonicalSiteUrl({ siteEnv: "production", siteUrl: "https://michaelnjodds.com" }),
  PRODUCTION_SITE_URL,
);
assert.equal(PRODUCTION_SITE_URL, "https://michaelnjodds.com");

const previewRobots = buildRobotsRules(true);
const previewRule = Array.isArray(previewRobots.rules) ? previewRobots.rules[0] : previewRobots.rules;
assert.equal(previewRule?.disallow, "/");
assert.equal(previewRobots.sitemap, undefined);

const productionRobots = buildRobotsRules(false);
assert.equal(productionRobots.sitemap, buildCanonicalUrl("/sitemap.xml"));

for (const route of ["/", "/contact", "/resources", "/phillips-event"]) {
  const metadata = buildRouteMetadata(route, { previewSite: true });
  const robots = metadata.robots as { index?: boolean; follow?: boolean } | undefined;
  assert.deepEqual(robots, { index: false, follow: false }, `${route} must be noindex,nofollow on the preview site`);
  assert.equal(metadata.alternates?.canonical, buildCanonicalUrl(route));
  assert.equal((metadata.openGraph as { url?: string } | undefined)?.url, buildCanonicalUrl(route));
}

const rootDir = process.cwd();
const layoutSource = readFileSync(path.join(rootDir, "src/app/layout.tsx"), "utf8");
assert.match(layoutSource, /metadataBase:\s*new URL\(SITE_URL\)/);
assert.match(layoutSource, /data-njo-analytics/);
assert.match(layoutSource, /PreviewSiteBanner/);
assert.match(layoutSource, /PreviewLeadGuard/);
assert.match(layoutSource, /isPreviewSite \? \(\s*<PreviewLeadGuard \/>/);
assert.match(layoutSource, /AnalyticsConsentManager/);
assert.match(layoutSource, /index:\s*false/);

const nextConfigSource = readFileSync(path.join(rootDir, "next.config.ts"), "utf8");
assert.match(nextConfigSource, /isPreviewSite/);
assert.match(nextConfigSource, /X-Robots-Tag/);
assert.match(nextConfigSource, /noindex, nofollow/);
assert.doesNotMatch(
  nextConfigSource,
  /x-vercel-skip-toolbar/,
  "Vercel honors skip-toolbar on the incoming request, not a response header. Disable the toolbar with VERCEL_PREVIEW_FEEDBACK_ENABLED=0 on the preview project.",
);

const analyticsSource = readFileSync(path.join(rootDir, "src/components/analytics-consent.tsx"), "utf8");
assert.match(analyticsSource, /if \(isPreviewSite\) return false;/);
assert.match(analyticsSource, /!isPreviewSite && consent === "accepted"/);

// Reviewing the saved analytics preference must not reset it, even briefly.
const choicesSource = readFileSync(path.join(rootDir, "src/components/privacy-choices-button.tsx"), "utf8");
assert.match(choicesSource, /dispatchEvent\(new Event\(OPEN_ANALYTICS_CHOICES_EVENT\)\)/);
assert.doesNotMatch(choicesSource, /localStorage|location\.reload|setAnalyticsConsent|ANALYTICS_CONSENT_CHANGE_EVENT/);
assert.match(analyticsSource, /addEventListener\(OPEN_ANALYTICS_CHOICES_EVENT, showChoices\)/);
assert.match(analyticsSource, /consent === null \|\| reviewingChoice/);
const revocation = analyticsSource.split("if (revoking && canRunGoogleAnalytics()) {")[1]?.split("}")[0] ?? "";
assert.match(revocation, /disableGoogleAnalytics\(\);/);
assert.match(revocation, /^\s*window\.location\.reload\(\);/m);
assert.doesNotMatch(revocation, /\bif\b|\breturn\b/);

const bookingButtonSource = readFileSync(path.join(rootDir, "src/components/booking-button.tsx"), "utf8");
assert.match(bookingButtonSource, /if \(isPreviewSite\)/);
assert.match(bookingButtonSource, /data-njo-preview-booking="1"/);
assert.match(bookingButtonSource, /type="button"/);
const previewBookingReturn = bookingButtonSource.split("if (isPreviewSite)")[1]?.split("return (")[1]?.split(");")[0] ?? "";
assert.match(previewBookingReturn, /type="button"/);
assert.doesNotMatch(
  previewBookingReturn,
  /<a[\s\S]*href=\{href\}/,
  "Preview BookingButton must not keep the live Calendly href.",
);

const bannerSource = readFileSync(path.join(rootDir, "src/components/preview-site-banner.tsx"), "utf8");
assert.match(bannerSource, /data-njo-preview-banner="1"/);
assert.match(bannerSource, /Preview site, not live/);
assert.match(bannerSource, /PRODUCTION_SITE_URL/);

assert.equal(PREVIEW_FORM_NOTICE, "Preview site: this form isn't sent.");

const noticeSource = readFileSync(path.join(rootDir, "src/components/preview-form-notice.tsx"), "utf8");
assert.match(noticeSource, /data-njo-preview-forms="1"/);

const successSource = readFileSync(path.join(rootDir, "src/components/pages/contact-success.tsx"), "utf8");
assert.match(successSource, /PreviewFormNotice/);

const readme = readFileSync(path.join(rootDir, "README.md"), "utf8");
assert.match(readme, /## Dev \/ client preview workflow/);
assert.match(readme, /https:\/\/dev\.michaelnjodds\.com/);
assert.match(readme, /NEXT_PUBLIC_SITE_ENV/);
assert.match(readme, /VERCEL_PREVIEW_FEEDBACK_ENABLED=0/);

const contactFormSource = readFileSync(path.join(rootDir, "src/components/pages/contact.tsx"), "utf8");
const phillipsFormSource = readFileSync(
  path.join(rootDir, "src/components/pages/phillips-event.tsx"),
  "utf8",
);
for (const [label, source] of [
  ["contact", contactFormSource],
  ["phillips", phillipsFormSource],
] as const) {
  assert.match(
    source,
    /if \(result === "sent"\) \{[\s\S]*?markLeadFormSubmitted/,
    `${label} must not mark the lead-form cooldown on preview submits.`,
  );
}

const emailLike = /nodemailer|from "resend"|@sendgrid\/mail|mailgun|postmark|formspree\.io/i;
const apiDir = path.join(rootDir, "src/app/api");

function walkFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) return walkFiles(fullPath);
    return fullPath.endsWith(".ts") || fullPath.endsWith(".tsx") ? [fullPath] : [];
  });
}

if (statSync(apiDir).isDirectory()) {
  for (const filePath of walkFiles(apiDir)) {
    const source = readFileSync(filePath, "utf8");
    assert.equal(
      emailLike.test(source),
      false,
      `${path.relative(rootDir, filePath)} must not send leads or email from API routes.`,
    );
  }
}

console.log("Preview-site env gates, canonical lock, and form/analytics wiring assertions passed.");
