import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import React, { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { withIrReplaceableTitle } from "@/components/irreplaceable-book-title";
import { IrreplaceableNewsCard } from "@/components/irreplaceable-news-card";
import CommunityPostDetailPage from "@/components/pages/community-post-detail";
import {
  buildCommunityPostPath,
  communityPosts,
  getCommunityPostArchiveLinks,
  getCommunityPostLinks,
  getCommunityPostUpdatedAt,
  getFeaturedHolidayGreeting,
} from "@/data/community-posts";
import {
  eventPrograms,
  getOccurrenceRegistrationPrice,
  getUpcomingEventPrograms,
  isEventOccurrenceUpcoming,
  isOccurrenceEarlyBirdAvailable,
  type EventOccurrence,
} from "@/data/events";
import { getPastEventYears, pastEvents } from "@/data/past-events";
import { buildProfileTabPath, resolveProfileTab } from "@/lib/profile-tabs";
import { buildCanonicalUrl } from "@/seo/canonical";
import { buildRouteMetadata } from "@/seo/metadata";

Object.assign(globalThis, { React });

const IRREPLACEABLE_COVER_SHA256 =
  "e30503f800b0b8786b69aa134069e10f60048f48362efb1d336f39640e0fb0de";
const IRREPLACEABLE_OG_SHA256 =
  "3986971a16ea4d5eee92459a17be5db5cdb844f0f7ea6b33a2ea8206638ba96f";
const IRREPLACEABLE_OG_ALT = "Dr. Njo holding a copy of IrReplaceable by Leah Roling.";
const IRREPLACEABLE_OG_PATH = "/media/irreplaceable-leah-roling-og.jpg";
const IRREPLACEABLE_OG_URL = `${buildCanonicalUrl(IRREPLACEABLE_OG_PATH)}?v=3`;

function fileSha256(relativePath: string) {
  return createHash("sha256")
    .update(readFileSync(path.join(process.cwd(), relativePath)))
    .digest("hex");
}

const sourceSnapshot = JSON.stringify(eventPrograms);

for (const program of eventPrograms) {
  for (const host of [program.conferenceHost, program.onlineHost]) {
    if (!host) continue;
    assert.ok(host.name.trim(), `${program.slug} host name is required`);
    assert.match(host.url, /^https:\/\//, `${program.slug} host url must be an https URL`);
  }
}

function normalizeVenueText(value: string): string {
  return value.normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .replace(/\p{Zs}/gu, " ")
    .replace(/\p{P}/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// MYDT locations are cities only. Speaker names/titles and program/occurrence
// highlights stay excluded: people names and alumni mentions are not venues.
const seminar = eventPrograms.find((program) => program.slug === "mastering-your-dental-transition");
assert.ok(seminar, "Mastering Your Dental Transition program must exist");
const cityStateOnly = /^[A-Z][A-Za-z .'-]+, [A-Z]{2}$/;
const venueOrStreet = /\b(?:tdic|kohan|phillips|quo|katella|dugoni)\b|\bthe dentists? insurance company\b|\b(?:post|k) (?:st|street)\b|\b(?:street|road|rd|avenue|ave|boulevard|blvd|lane|ln|court|suite|ste|floor)\b|\b\d+ (?:[a-z]+ ){0,8}(?:drive|dr|way)\b/;
function assertCityOnlyProse(value: string, field: string) {
  const normalized = normalizeVenueText(value);
  const message = `MYDT ${field} must not name a venue, street, or host firm`;
  assert.doesNotMatch(normalized, venueOrStreet, message);
  const words = normalized.split(" ");
  const isCityState = cityStateOnly.test(value);
  // Only exempt a leading Saint abbreviation or a trailing Connecticut state
  // code in city/state text. Other st/ct tokens (including numbered streets) fail.
  assert.ok(words.every((word, index) => {
    if (word === "st") return isCityState && index === 0;
    if (word === "ct") return isCityState && index === words.length - 1;
    return true;
  }), message);
}

for (const city of ["St. Louis, MO", "St. Paul, MN", "Hartford, CT"]) {
  assert.doesNotThrow(() => assertCityOnlyProse(city, "guard fixture"));
  assert.match(city, cityStateOnly, "Valid cities must pass the location format guard");
}
for (const street of ["1 Post Street", "123 Main St", "Main St", "Katella Ave", "Katella Ave, CA", "123 Main Ct", "Main Ct, CT"]) {
  assert.throws(() => assertCityOnlyProse(street, "guard fixture"),
    /MYDT guard fixture must not name a venue, street, or host firm/);
}

// Scan public prose, including fallback date/time labels and flyer alt text.
for (const field of ["title", "description", "locationLabel", "nextDateLabel", "timeLabel"] as const) {
  assertCityOnlyProse(seminar[field], field);
}
for (const occurrence of seminar.upcomingDates ?? []) {
  for (const field of ["location", "guestLabel", "headline", "flyerImageAlt", "dateLabel", "timeLabel"] as const) {
    assertCityOnlyProse(occurrence[field] ?? "", field);
  }
  assertCityOnlyProse(occurrence.pricing?.earlyBirdDeadlineLabel ?? "", "pricing.earlyBirdDeadlineLabel");
  assert.match(occurrence.location, cityStateOnly, "MYDT occurrence location must be city and state only");
  assert.equal(occurrence.guestLabel, undefined, "MYDT occurrences must not have guestLabel");
}

const beforeSeason = getUpcomingEventPrograms(new Date("2026-01-01T00:00:00-08:00"));
assert.equal(beforeSeason.length, 8, "All published programs should be upcoming at the start of the year");
assert.equal(beforeSeason[0].upcomingDates.length, 6, "All seminar dates should initially be upcoming");
assert.equal(beforeSeason[2].slug, "beyond-the-chair-anaheim");
assert.equal(beforeSeason[2].upcomingDates.length, 1);

const augustView = getUpcomingEventPrograms(new Date("2026-08-17T12:00:00-07:00"));
assert.equal(augustView.length, 7, "Completed programs must not render as upcoming");
assert.equal(augustView[0].slug, "beyond-the-chair-anaheim");
assert.equal(augustView[0].nextDateLabel, "September 25, 2026");
assert.equal(augustView[0].locationLabel, "The Phillips Group, 2300 E. Katella Ave, Suite 405, Anaheim, CA");
assert.equal(augustView[1].slug, "mastering-your-dental-transition");
assert.equal(augustView[1].nextDateLabel, "October 2, 2026");
assert.equal(augustView[1].nextOccurrence.location, "Sacramento, CA");
assert.equal(augustView[1].upcomingDates.length, 4);
assert.equal(augustView[1].completedOccurrences.length, 2);
assert.equal(augustView[1].scheduleLabel, "4 dates");
assert.equal(augustView[1].completedEventsLabel, "2 completed dates");

const winter = new Date("2026-12-26T12:00:00-08:00");
const winterOrder = [
  "dental-entrepreneur-fest-2027",
  "panel-of-experts-2027",
  "mastering-your-dental-transition",
  "gargle-growth-summit-2027",
  "panel-of-experts-sacramento-2027",
];
for (const programs of [eventPrograms, [...eventPrograms].reverse()]) {
  assert.deepEqual(
    getUpcomingEventPrograms(winter, programs).map((program) => program.slug),
    winterOrder,
    "Sort cards by their next remaining occurrence, independent of the source order",
  );
}

const afterSeason = getUpcomingEventPrograms(new Date("2026-10-03T00:00:00-07:00"));
assert.equal(afterSeason.length, 6, "The 2027 Anaheim seminar should remain available after the 2026 dates");
const afterSeasonSeminar = afterSeason.find((program) => program.slug === seminar.slug);
assert.ok(afterSeasonSeminar);
assert.equal(afterSeasonSeminar.nextDateLabel, "March 12, 2027");
assert.equal(afterSeasonSeminar.upcomingDates.length, 3);

const afterAnaheim = getUpcomingEventPrograms(new Date("2027-03-13T00:00:00-08:00"));
assert.equal(afterAnaheim.length, 4, "2027 San Francisco and Sacramento seminar dates remain after Anaheim");
const afterAnaheimSeminar = afterAnaheim.find((program) => program.slug === seminar.slug);
assert.ok(afterAnaheimSeminar);
assert.equal(afterAnaheimSeminar.nextDateLabel, "July 30, 2027");
assert.equal(
  afterAnaheimSeminar.nextOccurrence.location,
  "San Francisco, CA",
);
assert.equal(afterAnaheimSeminar.upcomingDates.length, 2);

const afterSanFrancisco = getUpcomingEventPrograms(new Date("2027-07-31T00:00:00-07:00"));
assert.equal(afterSanFrancisco.length, 4, "Sacramento October 15, 2027 should remain after San Francisco");
const afterSanFranciscoSeminar = afterSanFrancisco.find((program) => program.slug === seminar.slug);
assert.ok(afterSanFranciscoSeminar);
assert.equal(afterSanFranciscoSeminar.nextDateLabel, "October 15, 2027");
assert.equal(
  afterSanFranciscoSeminar.nextOccurrence.location,
  "Sacramento, CA",
);

assert.deepEqual(
  afterSanFrancisco.map((program) => program.nextDateTime.slice(0, 10)),
  ["2027-09-23", "2027-10-14", "2027-10-15", "2027-10-21"],
  "Summer dates must roll off and the later dinner must move behind the seminar",
);

const afterFinal = getUpcomingEventPrograms(new Date("2027-10-16T00:00:00-07:00"));
assert.deepEqual(
  afterFinal.map((program) => program.slug),
  ["panel-of-experts-2027"],
  "No seminar should remain open after the final occurrence; only the October 21 Bakersfield dinner remains",
);
assert.deepEqual(afterFinal[0].upcomingDates.map((occurrence) => occurrence.dateLabel), ["October 21, 2027"]);
assert.equal(getUpcomingEventPrograms(new Date("2027-10-22T00:00:00-07:00")).length, 0);

// 2027 Panel of Experts dinners (Dr. Njo, Nov 12 2026): cities only, no invented times or registration.
const panel2027 = getUpcomingEventPrograms(new Date("2026-11-13T12:00:00-08:00")).find(
  (program) => program.slug === "panel-of-experts-2027",
);
assert.ok(panel2027, "2027 Panel of Experts dinners must be listed");
assert.deepEqual(
  panel2027.upcomingDates.map((occurrence) => [
    occurrence.id,
    occurrence.dateLabel,
    occurrence.location,
    occurrence.startDateTime,
  ]),
  [
    ["orange-county-jan-2027", "January 21, 2027", "Orange County, CA", "2027-01-21"],
    ["thousand-oaks-may-2027", "May 20, 2027", "Thousand Oaks, CA", "2027-05-20"],
    ["el-segundo-jul-2027", "July 15, 2027", "El Segundo, CA", "2027-07-15"],
    ["bakersfield-oct-2027", "October 21, 2027", "Bakersfield, CA", "2027-10-21"],
  ],
);
assert.equal(panel2027.registrationUrl, undefined, "Do not invent a registration path");
assert.equal(panel2027.registrationStatus, "Details to follow");

const inProgressOccurrence: EventOccurrence = {
  dateLabel: "Test",
  timeLabel: "Multi-day",
  location: "Test location",
  startDateTime: "2026-06-04T09:00:00-04:00",
  endDateTime: "2026-06-06T17:00:00-04:00",
};
assert.equal(
  isEventOccurrenceUpcoming(inProgressOccurrence, new Date("2026-06-05T12:00:00-04:00")),
  true,
  "An in-progress multi-day event should remain current until its end",
);
assert.equal(
  isEventOccurrenceUpcoming(inProgressOccurrence, new Date("2026-06-06T18:00:00-04:00")),
  false,
  "A multi-day event should close after its end",
);

assert.equal(JSON.stringify(eventPrograms), sourceSnapshot, "Date derivation must not mutate editorial event data");

assert.equal(resolveProfileTab("?tab=news", ""), "news", "The news query should open the news tab");
assert.equal(
  resolveProfileTab("", "#dr-michael-njo-featured-on-next-level-ceo-tv"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#dental-lifestyles-40-over-40-2026"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#irreplaceable-leah-roling"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#backstage-business-spotlight-michael-njo"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#diana-fat-board-of-regents"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#practice-blueprint-roseville-aug-2026"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#another-perfect-match"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#beyond-the-chair-anaheim"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#panel-of-experts-dinner"),
  "news",
  "A direct news-section hash should open the news tab without requiring a query parameter",
);
assert.equal(
  resolveProfileTab("", "#sacramento-seminar-oct-2026"),
  "news",
  "The Sacramento seminar hash should open the news-tab calendar",
);
assert.equal(resolveProfileTab("", "#education-title"), "overview", "Overview hashes should not open the news tab");
assert.equal(
  buildProfileTabPath({
    pathname: "/michael-njo-dds",
    search: "?utm_source=newsletter",
    hash: "#panel-of-experts-dinner",
    tab: "news",
  }),
  "/michael-njo-dds?utm_source=newsletter&tab=news#panel-of-experts-dinner",
  "Selecting news should preserve unrelated query parameters and shareable hashes",
);
assert.equal(
  buildProfileTabPath({
    pathname: "/michael-njo-dds",
    search: "",
    hash: "#education-title",
    tab: "news",
  }),
  "/michael-njo-dds?tab=news",
  "Selecting news should discard a hash that belongs to hidden overview content",
);
assert.equal(
  buildProfileTabPath({
    pathname: "/michael-njo-dds",
    search: "?tab=news&utm_source=newsletter",
    hash: "#panel-of-experts-dinner",
    tab: "overview",
  }),
  "/michael-njo-dds?utm_source=newsletter",
  "Selecting overview should remove stale news state while preserving unrelated query parameters",
);

const beyondTheChair = eventPrograms.find((program) => program.slug === "beyond-the-chair-anaheim");
assert.equal(beyondTheChair?.category, "workshop", "Beyond the Chair keeps its venue as a workshop");
assert.ok(
  beyondTheChair?.registrationUrl?.startsWith("https://practicetransitionsinstitute.com/"),
  "Beyond the Chair must hand current registration intent to PTI",
);

assert.equal(
  seminar?.upcomingDates?.filter((occurrence) => occurrence.startDateTime.startsWith("2026-10-02")).length,
  1,
  "Do not duplicate the October 2, 2026 Sacramento date",
);
const sacramento = seminar?.upcomingDates?.find((occurrence) => occurrence.id === "sacramento-seminar-oct-2026");
assert.ok(sacramento, "Sacramento October 2 occurrence must keep a stable calendar id");
assert.equal(sacramento?.location, "Sacramento, CA");
assert.equal(sacramento?.timeLabel, "8am - 3pm");
assert.equal(sacramento?.startDateTime, "2026-10-02T08:00:00-07:00");
assert.equal(sacramento?.endDateTime, "2026-10-02T15:00:00-07:00");
assert.equal("flyerImage" in sacramento, false, "Sacramento must have no public flyer field");
assert.equal("flyerImageAlt" in sacramento, false, "Sacramento must have no public flyer alt field");
assert.deepEqual(
  sacramento?.speakers?.map((speaker) => speaker.name),
  ["Liz Armato", "Dr. Michael Njo"],
);
assert.equal(
  seminar?.registrationUrl,
  "https://practicetransitionsinstitute.com/events/practice-transition-seminar",
);
assert.equal(sacramento?.registrationPhoneDisplay, "(833) 784-1121");
assert.equal(
  isOccurrenceEarlyBirdAvailable(sacramento as EventOccurrence, new Date("2026-09-01T12:00:00-07:00")),
  true,
  "Early bird must remain available on September 1, 2026",
);
assert.equal(
  getOccurrenceRegistrationPrice(sacramento as EventOccurrence, new Date("2026-09-01T12:00:00-07:00")),
  297,
);
assert.equal(
  isOccurrenceEarlyBirdAvailable(sacramento as EventOccurrence, new Date("2026-09-03T00:00:00-07:00")),
  false,
  "Early bird must close after September 2, 2026",
);
assert.equal(
  getOccurrenceRegistrationPrice(sacramento as EventOccurrence, new Date("2026-09-03T00:00:00-07:00")),
  397,
);
assert.equal(
  communityPosts.some((post) => /sacramento seminar/i.test(`${post.slug} ${post.title}`)),
  false,
  "Sacramento seminar must stay on the calendar and not become a news/community post",
);

const sacramento2027 = seminar?.upcomingDates?.find((occurrence) =>
  occurrence.startDateTime.startsWith("2027-10-15"),
);
assert.ok(sacramento2027, "Sacramento October 15, 2027 must be on the seminar calendar");
assert.equal(sacramento2027?.dateLabel, "October 15, 2027");
assert.equal(sacramento2027?.timeLabel, "8am - 3pm");
assert.equal(sacramento2027?.location, "Sacramento, CA");
assert.equal(sacramento2027?.endDateTime, "2027-10-15T15:00:00-07:00");
assert.equal(sacramento2027?.flyerImage, undefined, "Do not reuse the 2026 Sacramento flyer on the 2027 date");

const sanFrancisco2027 = seminar?.upcomingDates?.find((occurrence) =>
  occurrence.startDateTime.startsWith("2027-07-30"),
);
assert.ok(sanFrancisco2027, "San Francisco July 30, 2027 must be on the seminar calendar");
assert.equal(sanFrancisco2027?.dateLabel, "July 30, 2027");
assert.equal(sanFrancisco2027?.timeLabel, "8am - 3pm");
assert.equal(
  sanFrancisco2027?.location,
  "San Francisco, CA",
);
assert.equal(sanFrancisco2027?.endDateTime, "2027-07-30T15:00:00-07:00");
// Dr. Njo's December 22, 2026 PTI 2027 Seminar Series announcement is the one
// requested post that names the 2027 seminar dates; the December 30 last-chance
// social post is archived on that same page. Calendar additions alone still must not
// become separate news posts.
assert.deepEqual(
  communityPosts
    .filter((post) => /july 30, 2027|october 15, 2027/i.test(`${post.slug} ${post.title} ${post.body.join(" ")}`))
    .map((post) => post.slug),
  ["pti-2027-seminar-series"],
  "2027 calendar dates must not become news/community posts, except Dr. Njo's PTI 2027 Seminar Series announcement",
);

const fortyOverFortyPost = communityPosts.find((post) => post.slug === "dental-lifestyles-40-over-40-2026");
assert.ok(fortyOverFortyPost, "Dental Lifestyles 40 Over 40 news post must exist");
assert.equal(fortyOverFortyPost?.publishedAt, "2026-10-23");
const fortyOverFortyBody = fortyOverFortyPost?.body.join(" ") ?? "";
assert.equal(fortyOverFortyPost?.link?.href, "https://dentallifestylesmagazine.com/dental-lifestyles-magazine-16th-issue/");
assert.equal(fortyOverFortyPost?.link?.label, "Read the issue");
assert.equal(
  fortyOverFortyPost?.image?.src,
  "/media/dental-lifestyles-40-over-40-honoree-2026.webp",
);
assert.equal(
  fortyOverFortyPost?.images?.[0]?.src,
  "/media/dental-lifestyles-40-over-40-honoree-2026.webp",
);
assert.equal(
  fortyOverFortyPost?.images?.[1]?.src,
  "/media/dental-lifestyles-magazine-16th-issue.webp",
);
assert.equal(fortyOverFortyPost?.image?.width, 1247);
assert.equal(fortyOverFortyPost?.image?.height, 1261);
assert.equal(fortyOverFortyPost?.images?.[0]?.width, 1247);
assert.equal(fortyOverFortyPost?.images?.[0]?.height, 1261);
assert.equal(fortyOverFortyPost?.socialImage?.src, "/media/dental-lifestyles-40-over-40-og.jpg");
assert.equal(fortyOverFortyPost?.socialImage?.width, 1200);
assert.equal(fortyOverFortyPost?.socialImage?.height, 630);
assert.equal(
  existsSync(path.join(process.cwd(), "public/media/dental-lifestyles-40-over-40-og.jpg")),
  true,
);
assert.equal(
  existsSync(path.join(process.cwd(), "public/media/dental-lifestyles-40-over-40-honoree-2026.webp")),
  true,
);
assert.equal(
  existsSync(path.join(process.cwd(), "public/media/dental-lifestyles-40-over-40-2026.webp")),
  false,
  "Unused publisher personalized graphic must be removed",
);
assert.equal(
  /https?:\/\//.test(fortyOverFortyBody),
  false,
  "40 Over 40 body must use the labeled issue link, not a raw URL",
);
assert.equal(
  /\b(Mike|Michael)\b/.test(fortyOverFortyBody),
  false,
  "40 Over 40 post copy must stay first-person and must not name him Mike or Michael",
);
assert.deepEqual(
  fortyOverFortyPost?.body,
  [
    "I am honored to be named one of Dental Lifestyles Magazine’s 2026 40 Over 40 awardees!",
    "After more than 30 years in dentistry, I’m grateful for the opportunities to learn, grow, and support fellow dentists as they navigate the many stages of practice ownership and transition.",
    "Thank you to Dental Lifestyles Magazine and the Nifty Thrifty Dentists community for this recognition. I’m proud to be part of a profession that continues to inspire me, and I look forward to helping more dentists build meaningful, successful futures.",
  ],
  "40 Over 40 body must stay the three approved paragraphs and must not add the pending issue sentence",
);
assert.equal(fortyOverFortyPost?.imageLayout, "stacked-hero");
assert.equal(
  fortyOverFortyBody.includes("Please check out the latest issue"),
  false,
  "Do not add the omitted Please check out the latest issue sentence",
);
assert.equal(
  /#\w|@Dental/.test(fortyOverFortyBody),
  false,
  "40 Over 40 body must not include hashtags or @-tags",
);
assert.equal(
  communityPosts.some((post) => post.slug === "dental-lifestyles-40-over-40-2026" && /eventbrite|registration/i.test(post.body.join(" "))),
  false,
  "40 Over 40 honor is news only and must not become an event listing",
);
assert.deepEqual(
  communityPosts.filter((post) => post.publishedAt === "2026-10-23").map((post) => post.slug).slice(0, 2),
  ["dental-lifestyles-40-over-40-2026", "irreplaceable-leah-roling"],
  "On the shared October 23 date, 40 Over 40 must render before IrReplaceable",
);

const irreplaceablePost = communityPosts.find((post) => post.slug === "irreplaceable-leah-roling");
assert.ok(irreplaceablePost, "IrReplaceable news post must exist");
assert.equal(irreplaceablePost?.publishedAt, "2026-10-23");
assert.equal(irreplaceablePost?.title, "Dr. Njo recommends IrReplaceable by Leah Roling");
assert.equal(irreplaceablePost?.image?.src, "/media/irreplaceable-leah-roling-dr-njo.webp");
assert.equal(irreplaceablePost?.image?.width, 1122);
assert.equal(irreplaceablePost?.image?.height, 1402);
assert.equal(irreplaceablePost?.socialImage?.src, IRREPLACEABLE_OG_PATH);
assert.equal(irreplaceablePost?.socialImage?.width, 1200);
assert.equal(irreplaceablePost?.socialImage?.height, 630);
assert.equal(irreplaceablePost?.socialImage?.alt, IRREPLACEABLE_OG_ALT);
assert.equal(irreplaceablePost?.socialImage?.cacheVersion, "3");
assert.equal(irreplaceablePost?.link, undefined, "IrReplaceable post must not add an external book link");
const irreplaceableSentCopy =
  "As a dentist and practice consultant, I see how easily business owners become the person everyone depends on for every decision. The focus of Leah Roling’s IrReplaceable—building accountable teams and growing without burnout—speaks directly to that challenge. Role clarity, ownership, and strong leadership are essential to building a business that supports both its team and its owner. These are meaningful topics for any practice owner who wants sustainable growth and more freedom.";
assert.deepEqual(
  irreplaceablePost?.body,
  [irreplaceableSentCopy],
  "IrReplaceable body must stay Dr. Njo's one sent paragraph, including the curly apostrophe",
);
assert.equal(irreplaceablePost?.body.length, 1);
assert.ok(
  irreplaceablePost?.body[0]?.includes("Roling’s"),
  "IrReplaceable body must use the curly apostrophe in Roling’s",
);
const irreplaceableBody = irreplaceablePost?.body.join(" ") ?? "";
assert.equal(
  /\b(Mike|Michael)\b/.test(`${irreplaceablePost?.title} ${irreplaceablePost?.description} ${irreplaceableBody}`),
  false,
  "IrReplaceable post copy must refer to him as Dr. Njo, not Mike or Michael",
);
assert.equal(
  /https?:\/\//.test(irreplaceableBody),
  false,
  "IrReplaceable post must not add an external book link",
);
assert.equal(
  communityPosts.some((post) => post.slug === "irreplaceable-leah-roling" && /eventbrite|registration/i.test(post.body.join(" "))),
  false,
  "IrReplaceable recommendation is news only and must not become an event listing",
);
assert.equal(
  communityPosts.some((post) => post.slug === "thank-you-valentina-holina"),
  false,
  "Do not ship an unrequested Valentina thank-you news post",
);

const communityPostDetailSource = readFileSync(
  path.join(process.cwd(), "src/components/pages/community-post-detail.tsx"),
  "utf8",
);
const profileNewsSource = readFileSync(
  path.join(process.cwd(), "src/components/pages/michael-njo-dds.tsx"),
  "utf8",
);
const irreplaceableNewsCardSource = readFileSync(
  path.join(process.cwd(), "src/components/irreplaceable-news-card.tsx"),
  "utf8",
);
assert.ok(
  communityPostDetailSource.includes("break-words") && communityPostDetailSource.includes("overflow-wrap:anywhere"),
  "Community post body paragraphs must wrap long words on narrow viewports",
);
assert.ok(
  communityPostDetailSource.includes("getCommunityPostLinks") && communityPostDetailSource.includes('rel="noopener noreferrer"'),
  "Community posts must be able to render a labeled external link",
);
assert.ok(
  communityPostDetailSource.includes('className="max-w-[54ch] break-words [overflow-wrap:anywhere]"'),
  "Community post body paragraphs must default to the 54ch measure",
);
assert.equal(
  communityPostDetailSource.includes("bodyMeasure") || communityPostDetailSource.includes("max-w-[68ch]"),
  false,
  "Community post body paragraphs must not keep a bodyMeasure opt-in or the 68ch measure",
);
assert.equal(
  communityPosts.some((post) => "bodyMeasure" in post),
  false,
  "Community posts must not carry a bodyMeasure opt-in",
);
assert.equal(communityPosts.length, 47, "Community inventory through January 1 New Year greeting");
{
  const post = communityPosts.find((item) => item.slug === "happy-new-year-2027");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.title, "Happy New Year 2027");
  assert.equal(post.category, "Holidays and Personal");
  assert.equal(post.publishedAt, "2027-01-01");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.equal(post.image.src, "/media/happy-new-year-2027.jpg");
  assert.equal(post.image.width, 1254);
  assert.equal(post.image.height, 1254);
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.ok(post.body.includes("As I have shared with so many of you over the years, “Retire as you go.” Don't wait until retirement to enjoy the life you are working so hard to build."));
  assert.deepEqual(getCommunityPostLinks(post).map((link) => link.href), [
    "https://www.facebook.com/permalink.php?story_fbid=pfbid02cNeLRpcMj2knmpBsgZTq4E8ED74GQ7rckcR7Dkvy7QnA1g9p1k56ykygv4NLFGbsl&id=61585387898445",
    "https://www.instagram.com/njodentalstrategies/p/DhqoWHnhRcw/",
    "https://www.linkedin.com/feed/update/urn:li:activity:7544803077573488641/",
  ]);
  assert.equal(getFeaturedHolidayGreeting(new Date("2027-01-01T07:59:59Z")), undefined);
  assert.equal(getFeaturedHolidayGreeting(new Date("2027-01-01T08:00:00Z"))?.slug, post.slug);
  assert.equal(getFeaturedHolidayGreeting(new Date("2027-01-08T07:59:59Z"))?.slug, post.slug);
  assert.equal(getFeaturedHolidayGreeting(new Date("2027-01-08T08:00:00Z")), undefined);
  assert.equal(getFeaturedHolidayGreeting(new Date("2026-12-25T08:00:00Z"))?.slug, "merry-christmas-2026");
  assert.ok(!eventPrograms.some((item) => item.slug === post.slug));
}
{
  const post = communityPosts.find((item) => item.slug === "mouthpiece-life-cycles-article");
  assert.ok(post?.showNewsSummary && post.image && post.images);
  assert.equal(post.title, "Mouthpiece Life Cycles Article — The Life Cycles of a Dentist: Are You Preparing for What Comes Next?");
  assert.equal(post.category, "Writing");
  assert.equal(post.publishedAt, "2026-12-31");
  assert.equal(post.imageLayout, "stacked-hero");
  assert.equal(post.image.src, "/media/mouthpiece-life-cycles-article.webp");
  assert.deepEqual(post.images.map((image) => image.src), [
    "/media/mouthpiece-life-cycles-article.webp",
    "/media/mouthpiece-life-cycles-article-square-instagram.webp",
  ]);
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.ok(existsSync(path.join(process.cwd(), "public/media/mouthpiece-life-cycles-article-square-instagram.webp")));
  assert.deepEqual(post.body, [
    'My article, "The Life Cycles of a Dentist: Are You Preparing for What Comes Next?", is in the Fall 2026 issue of Mouthpiece from The Peninsula Dental Society.',
    "A dental career isn't one straight line. It moves through eight life cycles: Formation, Launch, the Ownership Decision, Growth, Peak Performance, Conversion, Exit, and Renewal. Each stage should prepare you for the one that follows.",
    "A transition isn't one transaction at the end of a career. It's the result of hundreds, if not thousands, of decisions made along the way. The question isn't whether your career looks traditional. It's whether today's decisions are building the life, and the options, you'll want tomorrow.",
    "As we head into a new year, give your career an annual checkup. What comes next for you?",
  ]);
  for (const href of [
    "https://www.facebook.com/photo/?fbid=122161668717179596",
    "https://www.instagram.com/p/DhoDy31uNC5/",
    "https://www.linkedin.com/feed/update/urn:li:activity:7544441110463631360/",
  ]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href === href), href);
  }
  assert.ok(!eventPrograms.some((item) => item.slug === post.slug), "December 31 Mouthpiece article is news only and must not become an event listing");
}
{
  const post = communityPosts.find((item) => item.slug === "dental-entrepreneur-fest-2027-kickoff");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.title, "Dental Entrepreneur Fest 2027 — Kick Off 2027 in Orlando");
  assert.equal(post.publishedAt, "2026-12-29");
  assert.equal(post.image.src, "/media/dental-entrepreneur-fest-2027-panelist.webp");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.deepEqual(post.body, [
      "Looking for a strong way to kick off 2027? Join me on Saturday, January 16 at Dental Entrepreneur Fest 2027 at the Renaissance Orlando at SeaWorld.",
      "I'm excited to be on the panel alongside fellow practice owners, coaches, consultants, speakers, and industry builders. Whether you're growing a practice, building a dental business, or exploring what's next in your career, it's a great room to exchange ideas, ask real questions, and discover new collaborations.",
      "Check out DentalEntrepreneurFest.com or scan the QR code on the graphic to grab your spot—hope to see you in Orlando!",
    ]);
  for (const href of ["https://www.facebook.com/photo/?fbid=122161460715179596", "https://www.instagram.com/p/Dhi6iP6Bbsz/", "https://www.linkedin.com/feed/update/urn:li:share:7543716609631350785/"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href === href), href);
  }
  const festival = eventPrograms.filter((item) => item.title === "Dental Entrepreneur Fest 2027" && item.nextDateLabel === "January 16, 2027");
  assert.equal(festival.length, 1);
  assert.ok(!eventPrograms.some((item) => item.slug === post.slug), "The December 29 invitation reuses the existing Festival event");
  for (const href of [buildCommunityPostPath(post.slug), "/blog/dental-entrepreneur-fest-2027-panelist"]) {
    assert.ok(festival[0].relatedLinks?.some((link) => link.href === href), href);
  }
}
assert.equal(new Set(communityPosts.map((post) => post.slug)).size, communityPosts.length);
{
  const post = communityPosts.find((item) => item.slug === "merry-christmas-2026");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.publishedAt, "2026-12-25");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.ok(post.body.includes("After all, the greatest gift we can give one another is our time."));
  for (const id of ["122161059249179596", "DhYmGDKv5kt", "7542266577489084416"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href.includes(id)), id);
  }
}
{
  const post = communityPosts.find((item) => item.slug === "testimonial-justus-williams-dec-24");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.title, "Testimonial – Justus Williams");
  assert.equal(post.category, "Testimonials");
  assert.equal(post.publishedAt, "2026-12-24");
  assert.equal(post.image.src, "/media/testimonial-justus-williams-dec-24.webp");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.deepEqual(post.body, [
    "Grateful for kind words like these from Justus Williams, who bought his first practice.",
    "“Michael has made this such a smooth process for me. He knew my inexperience, but still guided and protected my decision making. I felt that everything was fairly and graciously handled. I am so grateful for his guidance. I am happy I was able to buy my first practice with Michael.”",
    "— Justus Williams, Practice Buyer",
  ]);
  for (const id of ["https://practicetransitionsinstitute.com/testimonials", "pfbid0m6cS5eoMtzSAQKzUpBrTDmkFAtFATSBpRjkY6UR89z93nH9MKHrtjmqBik6dVut3l", "DhWBp2HhZB3", "7541904200218128385"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href.includes(id)), id);
  }
  assert.ok(!eventPrograms.some((item) => item.slug === post.slug), "December 24 Justus Williams testimonial is news only and must not become an event listing");
}
{
  const post = communityPosts.find((item) => item.slug === "backstage-business-spotlight-dec-23");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.title, "Backstage Business Spotlight");
  assert.equal(post.publishedAt, "2026-12-23");
  assert.equal(post.image.src, "/media/backstage-business-spotlight-dec-23.webp");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.deepEqual(post.body, [
    "Honored to be featured in the Backstage Business Spotlight.",
    "Through Dental Strategies, I help dentists confidently navigate buying, selling, and transitioning practice ownership—practice valuations, succession planning, exit strategy, acquisitions, sales, and buy-in or buy-out guidance.",
    "Grateful to The Backstage Pass for the spotlight. You can learn more at backstagedentistry.com.",
  ]);
  for (const id of ["pfbid02KMvfZtuPq7ehF3PsMhTAYDXmG9Ywws9wwU8bHRhEtA5og5moqPaANbQGQymDmpQfl", "DhTcYxEx3RY", "7541543183013433344"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href.includes(id)), id);
  }
  assert.ok(communityPosts.some((item) => item.slug === "backstage-business-spotlight-michael-njo"), "September 21 Backstage spotlight article stays separate");
  assert.ok(!eventPrograms.some((item) => item.slug === post.slug), "December 23 Backstage spotlight is news only and must not become an event listing");
}
{
  const post = communityPosts.find((item) => item.slug === "pti-2027-seminar-series");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.heroImageLabel, "December 22, 2026 announcement graphic");
  assert.equal(post.publishedAt, "2026-12-22");
  assert.equal(getCommunityPostUpdatedAt(post), "2026-12-30");
  assert.equal(post.title, "PTI 2027 Seminar Series — Mastering Your Dental Transition");
  assert.equal(post.category, "Events and Webinars");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  assert.match(post.description, /ended December 31, 2026/i);
  assert.equal(/don't miss out/i.test(`${post.title} ${post.description} ${post.body.join(" ")}`), false);
  assert.equal(/\boffer ends december 31, 2026\b/i.test(post.body.join(" ")), false);
  const text = post.body.join("\n");
  for (const fragment of [
    "The $150 end-of-year savings offer ended December 31, 2026",
    "Registration remains open at the standard rate",
    "Anaheim — March 12, 2027",
    "San Francisco — July 30, 2027",
    "Sacramento — October 15, 2027",
  ]) {
    assert.ok(text.includes(fragment), fragment);
  }
  const lastChance = post.archives?.find((archive) => archive.publishedAt === "2026-12-30");
  assert.ok(lastChance, "December 30 last-chance social post must be archived on the seminar series page");
  assert.equal(lastChance?.title, "PTI 2027 Seminar Series — Last Chance to Save $150");
  assert.equal(lastChance?.image?.src, "/media/pti-2027-seminar-series-last-chance-dec-30.webp");
  assert.ok(existsSync(path.join(process.cwd(), "public", lastChance?.image?.src ?? "")));
  const archiveText = lastChance?.body.join("\n") ?? "";
  for (const fragment of [
    "On December 30, 2026",
    "That offer ended the next day, December 31, 2026.",
    "$247 for the first participant ($150 off the regular $397)",
    "$197 for each additional attendee",
    "standard registration",
  ]) {
    assert.ok(archiveText.includes(fragment), fragment);
  }
  for (const id of ["122161558767179596", "DhlewGwNUj9", "7544079229693444096"]) {
    assert.ok(getCommunityPostArchiveLinks(lastChance!).some((link) => link.href.includes(id)), id);
  }
  const seminarProgram = eventPrograms.filter((item) => item.slug === "mastering-your-dental-transition");
  assert.equal(seminarProgram.length, 1);
  assert.ok(seminarProgram[0].relatedLinks?.some((link) => link.href === buildCommunityPostPath(post.slug)));
  assert.equal(
    seminarProgram[0].relatedLinks?.find((link) => link.href === buildCommunityPostPath(post.slug))?.label,
    "Read the PTI 2027 Seminar Series announcement",
  );
  for (const id of ["pfbid0FjUhW79ecZWPXxLGi9gcntS3ADXCVpxdTTAZhHpRaNHL6zoczv5sC4zyiTu1kMvSl", "DhQ4NPXNbqi", "7541180120640843779"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href.includes(id)), id);
  }
}
{
  const post = communityPosts.find((item) => item.slug === "dental-entrepreneur-fest-2027-panelist");
  assert.ok(post?.showNewsSummary && post.image);
  assert.equal(post.publishedAt, "2026-12-21");
  assert.equal(resolveProfileTab("", "#" + post.slug), "news");
  assert.ok(existsSync(path.join(process.cwd(), "public", post.image.src)));
  const festival = eventPrograms.filter((item) => item.slug === "dental-entrepreneur-fest-2027");
  assert.equal(festival.length, 1);
  assert.ok(festival[0].relatedLinks?.some((link) => link.href === buildCommunityPostPath(post.slug)));
  for (const id of ["dentalentrepreneurfest.com", "pfbid02mEafpHSL", "DhOTxtpPYGu", "7540818627487473665"]) {
    assert.ok(getCommunityPostLinks(post).some((link) => link.href.includes(id)), id);
  }
}
{
  const post = communityPosts.find((candidate) => candidate.slug === "diana-fat-board-of-regents");
  assert.ok(post, "diana-fat-board-of-regents post must exist");
  assert.equal(post?.publishedAt, "2026-08-28");
  assert.equal(post?.image?.src, "/media/diana-fat-board-of-regents.webp");
  for (const href of [
    "https://www.facebook.com/photo/?fbid=122160320649179596&set=a.122119981017179596",
    "https://www.instagram.com/njodentalstrategies/p/DhGlf2ytG5O/",
    "https://www.linkedin.com/feed/update/urn:li:activity:7539367463000621056/",
  ]) {
    assert.ok(post?.links?.some((link) => link.href === href), "diana-fat-board-of-regents links the December 18 social post: " + href);
  }
  assert.ok(post?.body.join(" ").includes("Congratulations, Diana—this honor is so well deserved!"));
}
{
  for (const post of communityPosts.filter((post) => post.moments?.length || post.slug === "tony-choi-practice-sale")) {
    assert.equal(resolveProfileTab("", `#${post.slug}`), "news", post.slug);
  }
  assert.equal(resolveProfileTab("", "#reinvention"), "overview", "Open the film on Overview");
  const entries = communityPosts.flatMap((post) => post.moments ?? []);
  assert.equal(entries.length, 20);
  assert.equal(new Set(entries.map((item) => item.id)).size, 20);
  for (const item of entries) {
    assert.ok(item.text && item.alt && existsSync(path.join("public", item.src)), item.id);
  }
  const film = renderCommunityPost("reinvention");
  for (const ext of ["mp4", "vtt", "webp"]) {
    const file = "/media/stories/reinvention." + ext;
    assert.ok(film.includes(file) && existsSync(path.join("public", file)), file);
  }
  const testimonial = renderCommunityPost("tony-choi-practice-sale");
  for (const item of ["Tony Choi", "Dg-2IAmRs6z", "7538643969971269632", "pfbid02SZKeruTup", "tony-choi.png"]) {
    assert.ok(testimonial.includes(item), item);
  }
}
{
  const post = communityPosts.find((candidate) => candidate.slug === "best-seller-book");
  assert.ok(post, "best-seller-book post must exist");
  assert.equal(post?.title, "#1 Best Seller Book");
  assert.equal(post?.publishedAt, "2026-12-16");
  assert.equal(post?.showNewsSummary, true, "best-seller-book must be listed on the profile News tab");
  for (const ext of ["webp", "png"]) {
    assert.ok(existsSync(path.join(process.cwd(), "public/media/best-seller-book." + ext)), "best-seller-book " + ext + " must exist");
  }
  for (const href of [
    "https://www.amazon.com/dp/B0HRL1C1LZ",
    "https://www.facebook.com/permalink.php?story_fbid=pfbid02eHhfAm6wQZafvc77QxuwACRkQ9AhyqVUAWLDT9bdtVRX2wG7u6Thr3HbqREeGrNnl&id=61585387898445",
    "https://www.instagram.com/njodentalstrategies/p/DhBbYV1pPdo/",
    "https://www.linkedin.com/feed/update/urn:li:share:7539005232354181126/",
  ]) {
    assert.ok(post?.links?.some((link) => link.href === href), "best-seller-book links " + href);
  }
  assert.ok(post?.body.join(" ").includes("made the #1 Best Seller in Dentistry on Amazon Kindle"));
}
const nancy = communityPosts.find((post) => post.slug === "nancy-kay-coy-podcast");
assert.ok(nancy?.showNewsSummary && nancy.image);
assert.equal(nancy.youtubeId, "35AYmBafq7A");
assert.equal(nancy.publishedAt, "2026-12-14");
assert.ok(existsSync(path.join(process.cwd(), "public", nancy.image.src)));
assert.deepEqual(nancy.links?.map(({ label }) => label), ["Watch the episode on YouTube", "LinkedIn", "Facebook", "Instagram"]);
for (const [slug, files] of [
  ["grok-bot-shout-out-thank-you-dr-glenn-vo", ["webp", "png"]],
  ["hy-smith-loom-video", ["webp", "png"]],
] as const) {
  const post = communityPosts.find((candidate) => candidate.slug === slug);
  assert.ok(post, slug + " post must exist");
  assert.equal(post?.publishedAt, "2026-12-11");
  assert.equal(post?.showNewsSummary, true, slug + " must be listed on the profile News tab");
  for (const ext of files) {
    assert.ok(existsSync(path.join(process.cwd(), "public/media/" + slug + "." + ext)), slug + " " + ext + " must exist");
  }
}
const hySmithPost = communityPosts.find((post) => post.slug === "hy-smith-loom-video");
assert.ok(hySmithPost?.links?.some((link) => link.href === "https://www.facebook.com/reel/1180405291144310"), "Hy Smith post uses the reposted Facebook Reel link");
assert.equal(JSON.stringify(hySmithPost).includes("2100361597338220"), false, "Hy Smith post must not use the removed Facebook link");
assert.ok(hySmithPost?.links?.some((link) => link.href === "https://www.loom.com/share/7ad6f36081534b06bb17a1f0883db0ab"), "Hy Smith post links the Loom video");
assert.equal(hySmithPost?.embedUrl, undefined, "Hy Smith post does not embed Loom");
const tpdsPost = communityPosts.find((post) => post.slug === "tpds-2027-leadership-council");
assert.ok(tpdsPost, "TPDS 2027 Leadership Council post must exist");
assert.equal(tpdsPost?.title, "TPDS 2027 Leadership Council");
assert.equal(tpdsPost?.publishedAt, "2026-12-10");
assert.equal(tpdsPost?.showNewsSummary, true, "TPDS post must be listed on the profile News tab");
assert.equal(tpdsPost?.image?.src, "/media/tpds-2027-leadership-council.webp");
assert.equal(tpdsPost?.image?.fallbackSrc, "/media/tpds-2027-leadership-council.png");
assert.deepEqual(tpdsPost?.image && [tpdsPost.image.width, tpdsPost.image.height], [1080, 1080], "TPDS graphic keeps its 1080x1080 square size");
assert.ok(existsSync(path.join(process.cwd(), "public/media/tpds-2027-leadership-council.webp")));
assert.ok(existsSync(path.join(process.cwd(), "public/media/tpds-2027-leadership-council.png")));
assert.ok(tpdsPost?.body.join(" ").includes("appointed to the 2027 Leadership Council of The Peninsula Dental Society (TPDS)."));
for (const href of [
  "https://www.facebook.com/permalink.php?story_fbid=pfbid0rq3E574QuE2xwiiRpPin1Toqe82T5D6ZHp9WzixAcE9GgXUwyyg4h64ynKHcx7epl&id=61585387898445",
  "https://www.instagram.com/p/DgyBwK-hKxE/",
  "https://www.linkedin.com/posts/michael-njo-dds_peninsuladentalsociety-tpds-leadership-share-7536891890923909120-NEa7",
]) {
  assert.ok(tpdsPost?.links?.some((link) => link.href === href), "TPDS post links the December 10 social post: " + href);
}
const farranReviewPost = communityPosts.find((post) => post.slug === "howard-farran-dentaltown-review");
assert.ok(farranReviewPost, "Howard Farran Dentaltown Review post must exist");
assert.equal(farranReviewPost?.title, "Howard Farran Dentaltown Review");
assert.equal(farranReviewPost?.publishedAt, "2026-12-10");
assert.equal(farranReviewPost?.category, "Press & Reviews");
assert.equal(farranReviewPost?.image?.src, "/media/howard-farran-dentaltown-review.webp", "Farran post uses the Dentaltown graphic Dr. Njo supplied on December 10");
assert.equal(farranReviewPost?.image?.fallbackSrc, "/media/howard-farran-dentaltown-review.png");
assert.deepEqual(farranReviewPost?.image && [farranReviewPost.image.width, farranReviewPost.image.height], [1080, 1350], "Farran graphic keeps its 1080x1350 portrait size");
assert.ok(existsSync(path.join(process.cwd(), "public/media/howard-farran-dentaltown-review.webp")));
assert.ok(existsSync(path.join(process.cwd(), "public/media/howard-farran-dentaltown-review.png")));
assert.equal(/dentaltown\.com/i.test(JSON.stringify(farranReviewPost)), false, "Farran post must not link or embed Dentaltown");
assert.ok(farranReviewPost?.body.join(" ").includes("Most dentists will sell a practice once."));
assert.ok(farranReviewPost?.body.join(" ").includes("starting that conversation early gives you more time to decide what matters to you and your family."));
for (const href of [
  "https://www.amazon.com/dp/B0HRL1C1LZ",
  "https://www.facebook.com/permalink.php?story_fbid=pfbid02wcefh4hMPGNrAGZhgQwaj6WZFtevqdj2QewM8TUH7LrWXciB7gv8qL4tEzZJCkWal&id=61585387898445",
  "https://www.instagram.com/p/DgxYtv0pbXc/",
  "https://www.linkedin.com/feed/update/urn:li:activity:7536801625341022209/",
]) {
  assert.ok(farranReviewPost?.links?.some((link) => link.href === href), "Farran post links the December 10 social post: " + href);
}
assert.ok(
  profileNewsSource.includes("farranReviewCommunityPost") &&
    profileNewsSource.includes("howard-farran-dentaltown-review"),
  "Profile News tab must render the Farran review post from community-posts data",
);
assert.equal(
  resolveProfileTab("", "#howard-farran-dentaltown-review"),
  "news",
  "The Farran review hash should open the news tab",
);
assert.equal(
  resolveProfileTab("", "#dr-howard-farran-reviews-second-edition"),
  "news",
  "The previous Farran review hash should still open the news tab",
);
assert.ok(
  profileNewsSource.includes('id="dr-howard-farran-reviews-second-edition"') &&
    profileNewsSource.includes("id={farranReviewCommunityPost.slug}") &&
    !profileNewsSource.includes(
      '<div id="dr-howard-farran-reviews-second-edition"',
    ),
  "Profile News tab must keep the previous Farran hash on the date line, not a wrapper card",
);
const booksSource = readFileSync(path.join(process.cwd(), "src/components/pages/books.tsx"), "utf8");
assert.ok(
  booksSource.includes("Press & Reviews") &&
    booksSource.includes('href="/blog/howard-farran-dentaltown-review"') &&
    booksSource.includes("Howard Farran Dentaltown Review"),
  "Books page must include a Press & Reviews mention that links to the Farran post",
);
assert.ok(
  booksSource.includes('href="/blog/mouthpiece-life-cycles-article"') &&
    booksSource.includes("The Life Cycles of a Dentist: Are You Preparing for What Comes Next?"),
  "Books page Selected writing must link the Mouthpiece life-cycles article",
);
assert.equal(
  booksSource.includes("/blog/dr-howard-farran-reviews-second-edition"),
  false,
  "Books page must use the current Farran post slug",
);
const farranHtml = renderCommunityPost("howard-farran-dentaltown-review");
assert.ok(
  farranHtml.includes('type="image/webp"') &&
    farranHtml.includes("/media/howard-farran-dentaltown-review.webp") &&
    farranHtml.includes("/media/howard-farran-dentaltown-review.png"),
  "Farran detail page must serve the WebP graphic with a PNG fallback",
);
assert.ok(
  farranHtml.includes('href="https://www.amazon.com/dp/B0HRL1C1LZ"') &&
    farranHtml.includes("facebook.com/permalink.php?story_fbid=pfbid02wcefh4hMPGNrAGZhgQwaj6WZFtevqdj2QewM8TUH7LrWXciB7gv8qL4tEzZJCkWal") &&
    farranHtml.includes('href="https://www.instagram.com/p/DgxYtv0pbXc/"') &&
    farranHtml.includes('href="https://www.linkedin.com/feed/update/urn:li:activity:7536801625341022209/"'),
  "Farran detail page must link Amazon and the December 10 Facebook, Instagram, and LinkedIn posts",
);
assert.equal(
  countBodyMeasure(farranHtml),
  8,
  "Rendered Farran body must put 54ch on all four paragraphs and four labeled links",
);
assert.deepEqual(
  communityPosts.filter((post) => post.imageLayout === "stacked-hero").map((post) => post.slug),
  [
    "mouthpiece-life-cycles-article",
    "dental-practice-transitions-handbook-second-edition-bestseller",
    "dental-lifestyles-40-over-40-2026",
  ],
  "The Mouthpiece article, bestseller, and 40 Over 40 posts use the stacked hero layout",
);
{
  const html = renderCommunityPost("mouthpiece-life-cycles-article");
  assert.ok(
    html.includes("mouthpiece-life-cycles-article.webp") &&
      html.includes("mouthpiece-life-cycles-article-square-instagram.webp"),
    "Mouthpiece detail page must show the magazine page and the Instagram graphic",
  );
  assert.ok(
    html.includes('href="https://www.facebook.com/photo/?fbid=122161668717179596"') &&
      html.includes('href="https://www.instagram.com/p/DhoDy31uNC5/"') &&
      html.includes('href="https://www.linkedin.com/feed/update/urn:li:activity:7544441110463631360/"'),
    "Mouthpiece detail page must link the December 31 Facebook, Instagram, and LinkedIn posts",
  );
  assert.equal(
    countBodyMeasure(html),
    7,
    "Rendered Mouthpiece body must put 54ch on all four paragraphs and three labeled links",
  );
}
const bestsellerPost = communityPosts.find((post) => post.slug === "dental-practice-transitions-handbook-second-edition-bestseller");
assert.deepEqual(bestsellerPost?.images?.map((image) => image.src), [
  "/media/handbook-bestseller-circled-close-up.jpg",
  "/media/dental-practice-transitions-handbook-second-edition-bestseller.webp",
], "Show the circled badge first and Nancy Coy’s call underneath");
assert.equal(bestsellerPost?.image, bestsellerPost?.images?.[0]);
assert.equal(bestsellerPost?.socialImage?.src, "/media/handbook-bestseller-social.jpg");

const nextLevelCeoPost = communityPosts.find((post) => post.slug === "dr-michael-njo-featured-on-next-level-ceo-tv");
assert.ok(nextLevelCeoPost, "Next Level CEO TV news post must exist");
assert.equal(nextLevelCeoPost?.publishedAt, "2026-12-01");
assert.equal(nextLevelCeoPost?.title, "Dr. Michael Njo Featured on Next Level CEO TV");
assert.equal(nextLevelCeoPost?.image?.src, "/dr-njo-headshot-2026.webp");
assert.equal(nextLevelCeoPost?.image?.width, 766);
assert.equal(nextLevelCeoPost?.image?.height, 920);
assert.equal(
  existsSync(path.join(process.cwd(), "public/dr-njo-headshot-2026.webp")),
  true,
);
assert.equal(nextLevelCeoPost?.link?.href, "https://cast.insidesuccesstv.com/michael-njo");
assert.deepEqual(
  getCommunityPostLinks(nextLevelCeoPost!).map((item) => item.href),
  [
    "https://cast.insidesuccesstv.com/michael-njo",
    "https://www.courier-journal.com/press-release/story/262437/dr-michael-njo-featured-on-next-level-ceo-tv/",
  ],
  "Next Level CEO post must link the episode page and the Courier-Journal press release",
);
assert.equal(
  communityPosts.some((post) => post.slug === "dr-michael-njo-featured-on-next-level-ceo-tv" && /eventbrite|registration/i.test(post.body.join(" "))),
  false,
  "Next Level CEO TV feature is news only and must not become an event listing",
);
assert.equal(
  /https?:\/\//.test(nextLevelCeoPost?.body.join(" ") ?? ""),
  false,
  "Next Level CEO body must use labeled links, not raw URLs",
);
assert.ok(
  profileNewsSource.includes("nextLevelCeoCommunityPost") &&
    profileNewsSource.includes("dr-michael-njo-featured-on-next-level-ceo-tv"),
  "Profile News tab must render the Next Level CEO TV post from community-posts data",
);
for (const slug of [
  "another-perfect-match",
  "panel-of-experts-dinner-roseville",
  "backstage-retreat-2026-orlando",
  "dental-lifestyles-magazine-beyond-brokerage",
  "san-francisco-seminar-july-2026",
  "dugoni-business-club-highlights",
] as const) {
  const post = communityPosts.find((entry) => entry.slug === slug);
  assert.ok(post, `${slug} must exist`);
  assert.notEqual(post?.imageLayout, "stacked-hero", `${slug} must keep the original multi-image grid`);
  assert.ok((post?.images?.length ?? 0) >= 2, `${slug} must still be a multi-image post`);
}

function renderCommunityPost(slug: string) {
  const post = communityPosts.find((entry) => entry.slug === slug);
  assert.ok(post, `${slug} must exist`);
  return renderToStaticMarkup(createElement(CommunityPostDetailPage, { post }));
}

function countBodyMeasure(html: string) {
  return html.split("max-w-[54ch]").length - 1;
}

for (const post of communityPosts) {
  const html = renderCommunityPost(post.slug);
  const archiveMeasure = (post.archives ?? []).reduce(
    (count, archive) => count + archive.body.length + getCommunityPostArchiveLinks(archive).length,
    0,
  );
  const expected = post.body.length + getCommunityPostLinks(post).length + archiveMeasure;
  assert.equal(
    countBodyMeasure(html),
    expected,
    `${post.slug} must put 54ch on every body paragraph and labeled link`,
  );
  assert.equal(html.includes("max-w-[68ch]"), false, `${post.slug} must not use the 68ch measure`);
}

{
  const html = renderCommunityPost("pti-2027-seminar-series");
  assert.ok(html.includes("December 22, 2026 announcement graphic"), "December 22 savings graphic must be labeled as a dated announcement");
  assert.ok(html.includes("December 30, 2026 archive"), "Last-chance graphic must be framed as a dated archive");
  assert.ok(html.includes("Dated December 30, 2026 archive graphic"));
  assert.ok(html.includes("%2Fmedia%2Fpti-2027-seminar-series-last-chance-dec-30.webp"));
  assert.ok(html.includes("id=\"archive-2026-12-30\""));
  assert.ok(html.includes("href=\"https://www.facebook.com/photo/?fbid=122161558767179596\""));
  assert.ok(html.includes("href=\"https://www.instagram.com/p/DhlewGwNUj9/\""));
  assert.ok(html.includes("href=\"https://www.linkedin.com/feed/update/urn:li:share:7544079229693444096/\""));
  assert.equal(html.includes("Don't miss out on end-of-year savings"), false);
}

const nextLevelCeoHtml = renderCommunityPost("dr-michael-njo-featured-on-next-level-ceo-tv");
assert.ok(
  nextLevelCeoHtml.includes('href="https://cast.insidesuccesstv.com/michael-njo"') &&
    nextLevelCeoHtml.includes(
      'href="https://www.courier-journal.com/press-release/story/262437/dr-michael-njo-featured-on-next-level-ceo-tv/"',
    ),
  "Next Level CEO detail page must link the episode page and the Courier-Journal press release",
);
assert.equal(
  countBodyMeasure(nextLevelCeoHtml),
  5,
  "Rendered Next Level CEO body must put 54ch on all three paragraphs and both labeled links",
);

const fortyOverFortyHtml = renderCommunityPost("dental-lifestyles-40-over-40-2026");
assert.ok(
  fortyOverFortyHtml.includes("w-[80%]") &&
    fortyOverFortyHtml.includes("sm:w-[60%]") &&
    fortyOverFortyHtml.includes("max-w-[538px]") &&
    fortyOverFortyHtml.includes("(max-width: 639px) 80vw, (max-width: 768px) 60vw, 538px"),
  "Rendered 40 Over 40 promo must request 80vw below 640, 60vw through 768, and 538px after",
);
assert.equal(
  /sm:grid-cols-[23]/.test(fortyOverFortyHtml),
  false,
  "Rendered 40 Over 40 page must not use the shared multi-image grid",
);
assert.equal(
  countBodyMeasure(fortyOverFortyHtml),
  4,
  "Rendered 40 Over 40 body must put 54ch on all three paragraphs and the issue link",
);
assert.ok(
  fortyOverFortyHtml.includes("text-[13px]"),
  "Rendered community post tag pill must be 13px",
);

const dugoniHtml = renderCommunityPost("dugoni-business-club-highlights");
assert.ok(
  dugoniHtml.includes("sm:grid-cols-3"),
  "Rendered Dugoni post must keep the original shared multi-image grid",
);
assert.equal(
  dugoniHtml.includes("w-[60%]") || dugoniHtml.includes("w-[80%]") || dugoniHtml.includes("max-w-[538px]"),
  false,
  "Rendered Dugoni post must not receive the 40 Over 40 promo width",
);
assert.ok(
  dugoniHtml.includes("max-w-[54ch]"),
  "Rendered Dugoni post must use the shared 54ch body measure",
);

const fortyOverFortyMetadata = buildRouteMetadata(buildCommunityPostPath("dental-lifestyles-40-over-40-2026"));
const fortyOverFortyOgImages = fortyOverFortyMetadata.openGraph?.images;
const fortyOverFortyOgImage = Array.isArray(fortyOverFortyOgImages)
  ? fortyOverFortyOgImages[0]
  : fortyOverFortyOgImages;
assert.ok(fortyOverFortyOgImage && typeof fortyOverFortyOgImage === "object");
assert.equal(
  "url" in fortyOverFortyOgImage ? fortyOverFortyOgImage.url : undefined,
  "/media/dental-lifestyles-40-over-40-og.jpg",
);
assert.equal(
  "width" in fortyOverFortyOgImage ? fortyOverFortyOgImage.width : undefined,
  1200,
);
assert.equal(
  "height" in fortyOverFortyOgImage ? fortyOverFortyOgImage.height : undefined,
  630,
);
assert.deepEqual(fortyOverFortyMetadata.twitter?.images, ["/media/dental-lifestyles-40-over-40-og.jpg"]);
assert.equal(
  fortyOverFortyPost?.image?.src,
  "/media/dental-lifestyles-40-over-40-honoree-2026.webp",
  "On-page honoree graphic must stay the unaltered original",
);

const irreplaceableMetadata = buildRouteMetadata(buildCommunityPostPath("irreplaceable-leah-roling"));
const irreplaceableOgImages = irreplaceableMetadata.openGraph?.images;
const irreplaceableOgImage = Array.isArray(irreplaceableOgImages)
  ? irreplaceableOgImages[0]
  : irreplaceableOgImages;
assert.ok(irreplaceableOgImage && typeof irreplaceableOgImage === "object");
assert.equal(
  "url" in irreplaceableOgImage ? irreplaceableOgImage.url : undefined,
  IRREPLACEABLE_OG_URL,
);
assert.equal("width" in irreplaceableOgImage ? irreplaceableOgImage.width : undefined, 1200);
assert.equal("height" in irreplaceableOgImage ? irreplaceableOgImage.height : undefined, 630);
assert.deepEqual(irreplaceableMetadata.twitter?.images, [IRREPLACEABLE_OG_URL]);
assert.equal(
  "alt" in irreplaceableOgImage ? irreplaceableOgImage.alt : undefined,
  IRREPLACEABLE_OG_ALT,
);
assert.equal(
  irreplaceablePost?.image?.src,
  "/media/irreplaceable-leah-roling-dr-njo.webp",
  "On-page IrReplaceable cover must stay the pinned original webp",
);
assert.equal(
  fileSha256("public/media/irreplaceable-leah-roling-dr-njo.webp"),
  IRREPLACEABLE_COVER_SHA256,
  "On-page IrReplaceable cover bytes must stay pinned",
);
assert.equal(
  fileSha256("public/media/irreplaceable-leah-roling-og.jpg"),
  IRREPLACEABLE_OG_SHA256,
  "IrReplaceable OG JPEG bytes must stay pinned",
);

const irreplaceableTitleMarkup = '<em><span class="line-through">Ir</span>Replaceable</em>';

function htmlTextContent(html: string) {
  return html.replace(/<[^>]+>/g, "");
}

function countMarkup(html: string) {
  return html.split(irreplaceableTitleMarkup).length - 1;
}

function extractTag(html: string, tag: string) {
  return html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
}

function extractEm(html: string) {
  return html.match(/<em>([\s\S]*?)<\/em>/)?.[0] ?? "";
}

function accessibleNameFromMarkup(html: string) {
  // Markup name only: do not invent word boundaries from sr-only / 1px CSS.
  const labeled = html.match(/\saria-label="([^"]+)"/);
  if (labeled) {
    return labeled[1];
  }
  const withoutHidden = html.replace(
    /<([a-zA-Z0-9]+)([^>]*\saria-hidden="true"[^>]*)>([\s\S]*?)<\/\1>/g,
    "",
  );
  return htmlTextContent(withoutHidden).replace(/\s+/g, " ").trim();
}

function assertBookTitleNode(html: string, label: string) {
  const em = extractEm(html);
  assert.equal(em.includes(irreplaceableTitleMarkup) || em === irreplaceableTitleMarkup, true, `${label} must use the line-through span`);
  assert.equal(htmlTextContent(em), "IrReplaceable", `${label} textContent must be exactly IrReplaceable`);
  assert.equal(accessibleNameFromMarkup(em), "IrReplaceable", `${label} accessible name must be exactly IrReplaceable`);
  assert.equal(
    em.includes("sr-only") || em.includes("aria-hidden") || /<s[\s/>]/.test(em) || em.includes("aria-label"),
    false,
    `${label} must not use sr-only, aria-hidden, s, or aria-label`,
  );
}

const irreplaceableH1Html = renderToStaticMarkup(
  createElement("h1", null, withIrReplaceableTitle("IrReplaceable")),
);
assert.equal(htmlTextContent(irreplaceableH1Html), "IrReplaceable", "H1 textContent must be exactly IrReplaceable");
assert.equal(accessibleNameFromMarkup(irreplaceableH1Html), "IrReplaceable", "H1 accessible name must be exactly IrReplaceable");

const irreplaceableHtml = renderCommunityPost("irreplaceable-leah-roling");
assert.equal(
  countBodyMeasure(irreplaceableHtml),
  1,
  "Rendered IrReplaceable body must use the 54ch measure once",
);
const irreplaceablePageH1 = extractTag(irreplaceableHtml, "h1");
const irreplaceableSubtitle =
  irreplaceableHtml.match(/<p class="max-w-3xl[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
const irreplaceableBodyHtml = irreplaceableHtml.split("</header>")[1] ?? "";
assert.equal(countMarkup(irreplaceablePageH1), 1, "IrReplaceable H1 must contain the title markup once");
assert.equal(countMarkup(irreplaceableSubtitle), 1, "IrReplaceable subtitle must contain the title markup once");
assert.equal(countMarkup(irreplaceableBodyHtml), 1, "IrReplaceable body must contain the title markup once");
assert.equal(countMarkup(irreplaceableHtml), 3, "IrReplaceable post must render the title markup exactly 3 times: H1, subtitle, body");
assertBookTitleNode(irreplaceablePageH1, "H1");
assertBookTitleNode(irreplaceableSubtitle, "subtitle");
assertBookTitleNode(irreplaceableBodyHtml, "body");
assert.equal(
  htmlTextContent(irreplaceablePageH1),
  "Dr. Njo recommends IrReplaceable by Leah Roling",
  "Rendered IrReplaceable H1 textContent must not double or split Ir",
);

const irreplaceableNewsCardHtml = renderToStaticMarkup(createElement(IrreplaceableNewsCard));
const irreplaceableNewsH2 = extractTag(irreplaceableNewsCardHtml, "h2");
const irreplaceableNewsBody =
  irreplaceableNewsCardHtml.match(/<p class="text-pretty[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
assert.equal(countMarkup(irreplaceableNewsH2), 1, "News card title must contain the title markup once");
assert.equal(countMarkup(irreplaceableNewsBody), 1, "News card body must contain the title markup once");
assert.equal(countMarkup(irreplaceableNewsCardHtml), 2, "News card must render the title markup in the H2 and body only");
assertBookTitleNode(irreplaceableNewsH2, "News card title");
assertBookTitleNode(irreplaceableNewsBody, "News card body");
assert.ok(
  htmlTextContent(irreplaceableNewsCardHtml).includes(irreplaceableSentCopy),
  "News card must render Dr. Njo's full sent paragraph",
);
assert.ok(
  irreplaceableNewsCardHtml.includes("As a dentist and practice consultant"),
  "Rendered News card must include the opening of Dr. Njo's sent paragraph",
);
assert.ok(
  irreplaceableNewsCardHtml.includes("text-[13px]"),
  "Rendered News card date must stay 13px",
);
assert.equal(
  /<p class="text-xs /.test(irreplaceableNewsCardHtml),
  false,
  "Rendered News card date must not fall back to text-xs",
);
assert.ok(
  irreplaceableNewsCardSource.includes("export const newsCardDateClass =") &&
    irreplaceableNewsCardSource.includes('"text-[13px] font-semibold uppercase tracking-[0.2em] text-brand"'),
  "News card date class must stay 13px",
);
assert.ok(
  irreplaceableNewsCardSource.includes("withIrReplaceableTitle(irreplaceableCommunityPost.title)") &&
    irreplaceableNewsCardSource.includes("withIrReplaceableTitle(paragraph)"),
  "IrReplaceable news card title and body must render through the shared title helper",
);
assert.ok(
  profileNewsSource.includes("<IrreplaceableNewsCard />"),
  "Profile News tab must render the shared IrReplaceable news card",
);

const spotlightPost = communityPosts.find((post) => post.slug === "backstage-business-spotlight-michael-njo");
assert.ok(spotlightPost, "Backstage Business Spotlight news post must exist");
assert.equal(spotlightPost?.publishedAt, "2026-09-21");
assert.equal(
  communityPosts.some((post) => post.slug === "backstage-business-spotlight-michael-njo" && /eventbrite|registration/i.test(post.body.join(" "))),
  false,
  "Backstage spotlight is news only and must not become an event listing",
);
const spotlightHtml = renderCommunityPost("backstage-business-spotlight-michael-njo");
assert.ok(
  spotlightHtml.includes('href="https://www.linkedin.com/in/michael-njo-dds/"'),
  "Spotlight must link to Dr. Njo’s current LinkedIn profile",
);
assert.doesNotMatch(spotlightPost.body.join(" "), /linkedin\.com\/in\//, "Keep the profile link in the clickable link field");
assert.ok(
  spotlightHtml.includes("max-w-[54ch]"),
  "Spotlight must use the shared 54ch body measure",
);

const dinnerPost = communityPosts.find((post) => post.slug === "panel-of-experts-dinner-roseville");
assert.ok(dinnerPost, "Panel of Experts dinner recap must exist");
assert.equal(
  dinnerPost?.body.some((paragraph) => /upcoming event scheduled for August 27/i.test(paragraph)),
  false,
  "Dinner recap must not advertise the completed Roseville dinner as upcoming",
);

assert.equal(
  /Looking forward to the next event in Roseville/i.test(profileNewsSource),
  false,
  "Profile news copy must not treat the completed Roseville dinner as upcoming",
);
assert.ok(
  profileNewsSource.includes("communityPosts") &&
    irreplaceableNewsCardSource.includes("communityPosts") &&
    irreplaceableNewsCardSource.includes("withIrReplaceableTitle"),
  "IrReplaceable news card must render from community-posts data",
);
assert.equal(
  profileNewsSource.includes("As a dentist and practice consultant") ||
    irreplaceableNewsCardSource.includes("As a dentist and practice consultant"),
  false,
  "IrReplaceable news card must not hardcode Dr. Njo's sent copy",
);

if (process.env.NEWS_POLISH_MUTANTS === "1") {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/check-events-mutants.ts"], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: "inherit",
  });
  assert.equal(result.status, 0, "opt-in news-polish mutant suite must pass");
}

console.log("Event date-state and profile-tab assertions passed.");

const dinner = eventPrograms.find((program) => program.slug === "panel-of-experts-sacramento-2027");
assert.ok(dinner, "Confirmed Sacramento dinner must be listed");
assert.equal(dinner.registrationStatus, "Details to follow");
assert.equal(dinner.nextDateTime, "2027-10-14", "Do not invent a dinner time");
assert.equal(dinner.locationLabel, "Frank Fat's Restaurant, Sacramento, CA");
assert.equal(dinner.registrationUrl, undefined, "Do not invent a registration path");
assert.equal(dinner.upcomingDates?.[0].speakers, undefined);
assert.equal(isEventOccurrenceUpcoming(dinner.upcomingDates![0], new Date("2027-10-14T23:59:00-07:00")), true);
assert.equal(isEventOccurrenceUpcoming(dinner.upcomingDates![0], new Date("2027-10-15T00:00:00-07:00")), false);

// Past events archive (Dr. Njo, Nov 2 2026): mirrored from PTI, cities only.
const archiveNov2 = getPastEventYears(new Date("2026-11-02T12:00:00-08:00"));
assert.deepEqual(archiveNov2.map((year) => year.year), [2026, 2025], "Archive groups by year, newest first");
assert.deepEqual(
  archiveNov2[1].events.map((event) => event.dateLabel),
  ["August 27, 2025", "July 11, 2025", "March 28, 2025"],
  "2025 events section lists every 2025 event, newest first",
);
assert.equal(archiveNov2[0].events[0].id, "sacramento-seminar-oct-2026");
for (const event of pastEvents) {
  assert.doesNotMatch(
    event.city,
    /TDIC|Kohan|Phillips|Dugoni|Crown|QUO|Fat|Group|Headquarters|University/i,
    `Archive shows cities only: ${event.id}`,
  );
}
assert.deepEqual(
  pastEvents.filter((event) => event.soldOut).map(({ id, city, lastDay }) => [id, city, lastDay]),
  [["practice-blueprint-dinner-el-segundo-2026", "El Segundo", "2026-08-13"]],
  "Only the August 13 El Segundo dinner has a confirmed sold-out notice",
);
assert.deepEqual(
  archiveNov2[0].events.filter((event) => event.category === "dinner").map((event) => [event.dateLabel, event.city, event.soldOut]),
  [["August 27, 2026", "Roseville", false], ["August 13, 2026", "El Segundo", true]],
  "The two August dinner dates have independent capacity records",
);
const archiveDec10 = getPastEventYears(new Date("2026-12-10T12:00:00-08:00"));
assert.deepEqual(
  archiveDec10.flatMap((year) => year.events.map((event) => event.id)),
  pastEvents.map((event) => event.id),
  "Every listed past event is before Dec 10, 2026",
);
const archiveIds = (date: string) =>
  getPastEventYears(new Date(date)).flatMap((year) => year.events.map((event) => event.id));
assert.ok(!archiveIds("2026-10-02T20:00:00-07:00").includes("sacramento-seminar-oct-2026"), "Event day is not past yet");
assert.ok(archiveIds("2026-10-03T00:00:00-07:00").includes("sacramento-seminar-oct-2026"), "Archived the next Pacific day");
assert.ok(!archiveIds("2026-06-05T12:00:00-07:00").includes("leadership-retreat-savannah-2026"), "Multi-day event stays out until its last day passes");

console.log("Past events archive assertions passed.");
