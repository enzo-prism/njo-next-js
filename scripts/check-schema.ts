import assert from "node:assert/strict";
import { buildResourceArticlePath, resourceArticles } from "@/data/resource-articles";
import { buildCommunityPostPath } from "@/data/community-posts";
import { testimonialPages } from "@/data/testimonials";
import { buildPageStructuredData } from "@/seo/route-structured-data";
import {
  buildEventPostalAddress,
  buildUpcomingEventNodes,
  practiceTransitionsInstitute,
} from "@/seo/structured-data";

const forbiddenTypes = new Set(["Review", "AggregateRating", "Rating"]);

function walk(value: unknown, visitor: (value: unknown) => void) {
  visitor(value);
  if (Array.isArray(value)) {
    value.forEach((item) => walk(item, visitor));
    return;
  }
  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) {
      walk(nested, visitor);
    }
  }
}

const paths = [
  "/",
  "/michael-njo-dds",
  "/dr-michael-njo-interview",
  "/navigating-dental-insurance-podcast",
  "/resources",
  "/contact",
  "/contact/success",
  "/testimonials",
  ...testimonialPages.slice(0, 12).map((item) => `/testimonials/${item.slug}`),
  ...resourceArticles.slice(0, 12).map((item) => buildResourceArticlePath(item.slug)),
];

for (const path of paths) {
  const data = buildPageStructuredData(path);
  assert.ok(data, `Expected structured data for ${path}`);

  walk(data, (node) => {
    if (!node) return;
    if (typeof node === "string" && forbiddenTypes.has(node)) {
      throw new Error(`Forbidden schema type ${node} detected for ${path}`);
    }
  });
}

/** Every VideoObject in a JSON-LD tree, whether "@type" is a string or an array. */
function collectVideoObjects(node: unknown): Record<string, unknown>[] {
  if (Array.isArray(node)) return node.flatMap(collectVideoObjects);
  if (!node || typeof node !== "object") return [];
  const record = node as Record<string, unknown>;
  const own = [record["@type"]].flat().includes("VideoObject") ? [record] : [];
  return [...own, ...Object.values(record).flatMap(collectVideoObjects)];
}

// Only the personal video on /books and the featured interview may emit a VideoObject.
const expectedVideoObjects = new Map<string, number>([["/books", 1], ["/dr-michael-njo-interview", 1]]);
for (const path of [...new Set([...paths, "/books", "/resources/second-book", "/phillips-event", "/dentalflix"])]) {
  assert.equal(
    collectVideoObjects(buildPageStructuredData(path)).length,
    expectedVideoObjects.get(path) ?? 0,
    `Unexpected VideoObject count for ${path}`,
  );
}

const dentalExitBlueprintPath = buildResourceArticlePath("dental-exit-blueprint");
const dentalExitBlueprintSchema = buildPageStructuredData(dentalExitBlueprintPath);
assert.ok(dentalExitBlueprintSchema, "Expected structured data for the Dental Exit Blueprint launch");

const dentalExitBlueprintGraph = dentalExitBlueprintSchema["@graph"] as Array<Record<string, unknown>>;
const dentalExitBlueprintBook = dentalExitBlueprintGraph.find((node) => node["@type"] === "Book");
const dentalExitBlueprintNews = dentalExitBlueprintGraph.find((node) => node["@type"] === "NewsArticle");

assert.deepEqual(
  dentalExitBlueprintBook,
  {
    "@type": "Book",
    "@id": "https://michaelnjodds.com/resources/dental-exit-blueprint#book",
    name: "The Dental Exit Blueprint: The 13 EBITDA Levers That Drive Maximum Value",
    description:
      "The Dental Exit Blueprint: The 13 EBITDA Levers That Drive Maximum Value is a new guide led by Elijah Desmond, with Dr. Michael A. Njo as a contributing author.",
    url: "https://dentalexitblueprint.com",
    sameAs: ["https://dentalexitblueprint.com", "https://www.amazon.com/dp/B0H8WL3F6H"],
    image: {
      "@id": "https://michaelnjodds.com/resources/dental-exit-blueprint#primaryimage",
    },
    datePublished: "2026-07-15T00:00:00Z",
    author: {
      "@type": "Person",
      name: "Elijah Desmond",
    },
    contributor: [
      {
        "@type": "Person",
        name: "Michael A. Njo",
      },
    ],
    subjectOf: {
      "@id": "https://michaelnjodds.com/resources/dental-exit-blueprint#launch-announcement",
    },
  },
  "Dental Exit Blueprint book schema changed unexpectedly",
);

assert.ok(dentalExitBlueprintNews, "Dental Exit Blueprint launch must emit NewsArticle schema");
assert.equal(dentalExitBlueprintNews?.datePublished, "2026-07-15T00:00:00Z");
assert.equal(
  dentalExitBlueprintNews?.isBasedOn,
  "https://dental.einnews.com/pr_news/926794522/dental-pitch-advisory-brokerage-launches-29-author-exit-guide-at-the-dykema-dso-conference-2026",
);
assert.ok(!("isbn" in (dentalExitBlueprintBook || {})), "Do not add an unverified Dental Exit Blueprint ISBN");
assert.ok(!("publisher" in (dentalExitBlueprintBook || {})), "Do not add an unverified Dental Exit Blueprint publisher");
assert.ok(!JSON.stringify(dentalExitBlueprintSchema).includes("#1"), "Do not add an unverified #1 claim");

const networkRecommendationSchema = buildPageStructuredData("/resources/the-unlocked-practice");
const networkGraph = networkRecommendationSchema?.["@graph"] as Array<Record<string, unknown>>;
const recommendedBook = networkGraph.find((node) => node["@type"] === "Book");
const recommendationArticle = networkGraph.find((node) => node["@type"] === "BlogPosting");
assert.deepEqual(recommendedBook?.author, [
  { "@type": "Person", name: "Monica Cappelli" },
  { "@type": "Person", name: "Anthony Jurjevic" },
  { "@type": "Person", name: "Duane Tinker" },
], "The recommended book must credit its three authors, separately from Dr. Njo");
assert.equal(recommendedBook?.url, "https://www.amazon.com/dp/B0HMM29ZMX");
assert.equal((recommendationArticle?.author as Record<string, unknown>)?.name, "Michael Njo, DDS");
assert.deepEqual(recommendationArticle?.about, { "@id": "https://michaelnjodds.com/resources/the-unlocked-practice#book" });
assert.ok(!networkGraph.some((node) => node["@type"] === "NewsArticle"), "A recommendation is not a book-launch announcement");
for (const key of ["isbn", "publisher", "datePublished", "image", "aggregateRating", "offers"]) {
  assert.ok(!(key in (recommendedBook || {})), `Do not invent recommended-book ${key}`);
}

const expectedEventCities: Record<string, [string, string]> = {
  "Orlando, FL": ["Orlando", "FL"],
  "Cancún, Mexico": ["Cancún", "Quintana Roo"],
  "Sacramento, CA": ["Sacramento", "CA"],
  "Orange County, CA": ["Orange County", "CA"],
  "San Francisco, CA": ["San Francisco", "CA"],
  "Anaheim, CA": ["Anaheim", "CA"],
  "Los Angeles, CA": ["Los Angeles", "CA"],
  "Thousand Oaks, CA": ["Thousand Oaks", "CA"],
  "El Segundo, CA": ["El Segundo", "CA"],
  "Savannah, GA": ["Savannah", "GA"],
  "Bakersfield, CA": ["Bakersfield", "CA"],
  "Frank Fat's Restaurant, Sacramento, CA": ["Sacramento", "CA"],
  "The Phillips Group, 2300 E. Katella Ave, Suite 405, Anaheim, CA": ["Anaheim", "CA"],
};
// Start before the season so completed workshops/retreats are also covered.
function assertEventOrganizerUrl(node: Record<string, unknown>) {
  if (node.name === "Panel of Experts Dinner") {
    assert.equal(node.organizer, undefined, "No unconfirmed dinner organizer");
    return;
  }

  const organizer = node.organizer as Record<string, unknown> | undefined;
  assert.ok(organizer, `${node.name} must emit an organizer`);
  assert.equal(organizer["@type"], "Organization", `${node.name} organizer must be an Organization`);
  assert.equal(typeof organizer.name, "string", `${node.name} organizer is missing name`);
  assert.match(
    String(organizer.url),
    /^https:\/\//,
    `${node.name} organizer is missing a valid https url`,
  );

  const expectedOrganizerByName: Record<string, { name: string; url: string; id?: string }> = {
    "The 2027 Insurance Playbook": {
      name: "Insurance Untangled",
      url: "https://www.insuranceuntangled.com/events/",
    },
    "Dental Entrepreneur Fest 2027": {
      name: "Dental Entrepreneur Fest",
      url: "https://dentalentrepreneurfest.com/",
    },
    "GARGLE: The Growth Summit": {
      name: "Gargle",
      url: "https://gargle.com/",
    },
  };
  const expected = expectedOrganizerByName[String(node.name)] ?? {
    name: practiceTransitionsInstitute.name,
    url: practiceTransitionsInstitute.url,
    id: practiceTransitionsInstitute.id,
  };
  assert.equal(organizer.name, expected.name, `${node.name} organizer name drifted`);
  assert.equal(organizer.url, expected.url, `${node.name} organizer url drifted`);
  if (expected.id) {
    assert.equal(organizer["@id"], expected.id, `${node.name} organizer @id drifted`);
  }
}

const allEventNodes = buildUpcomingEventNodes(new Date("2026-01-01T00:00:00-08:00"));
assert.equal(allEventNodes.length, 16);
for (const node of [...allEventNodes, ...buildUpcomingEventNodes()]) {
  const place = node.location as Record<string, unknown>;
  assertEventOrganizerUrl(node);
  if (node.name === "The 2027 Insurance Playbook") {
    assert.equal(place["@type"], "VirtualLocation");
    assert.equal(node.eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
    assert.equal(node.endDate, "2026-12-09T11:00:00-08:00");
    continue;
  }
  assert.equal(place["@type"], "Place");
  const expectedCity = expectedEventCities[place.name as string];
  assert.ok(expectedCity, `Add a verified city/state expectation for ${place.name}`);
  assert.deepEqual(place.address, {
    "@type": "PostalAddress",
    addressLocality: expectedCity[0],
    addressRegion: expectedCity[1],
    addressCountry: place.name === "Cancún, Mexico" ? "MX" : "US",
  }, `${place.name} must have only a city/state/country PostalAddress, without streetAddress`);
  assert.equal(node["@type"], ["Leadership Retreat", "Panel of Experts Dinner", "Dental Entrepreneur Fest 2027", "GARGLE: The Growth Summit"].includes(node.name as string)
    ? "Event" : "EducationEvent");
}
for (const invalidLocation of ["Sacramento", "Sacramento, California", "1201 K St, CA", "Suite 405, CA"]) {
  assert.throws(() => buildEventPostalAddress(invalidLocation), /Event location must end with a city and state/);
}

const augustEventNodes = buildUpcomingEventNodes(new Date("2026-08-17T12:00:00-07:00"));
assert.deepEqual(
  augustEventNodes.map((node) => node.startDate),
  [
    "2026-09-25T08:30:00-07:00", "2026-10-02T08:00:00-07:00", "2026-12-09T09:00:00-08:00",
    "2027-01-16T08:00:00-05:00", "2027-01-21", "2027-03-12T08:00:00-08:00",
    "2027-05-20", "2027-07-15", "2027-07-30T08:00:00-07:00", "2027-09-23",
    "2027-10-14", "2027-10-15T08:00:00-07:00", "2027-10-21",
  ],
  "Emit all remaining dates in order even when programs overlap",
);
assert.equal(augustEventNodes[0].name, "The Dental Practice Beyond the Chair");
assert.equal(augustEventNodes[0]["@type"], "EducationEvent", "Beyond the Chair workshop remains an EducationEvent");
const dinnerNodes = augustEventNodes.filter((node) => node.name === "Panel of Experts Dinner");
assert.deepEqual(
  dinnerNodes.map((node) => [node.startDate, (node.location as Record<string, unknown>).name]),
  [
    ["2027-01-21", "Orange County, CA"],
    ["2027-05-20", "Thousand Oaks, CA"],
    ["2027-07-15", "El Segundo, CA"],
    ["2027-10-14", "Frank Fat's Restaurant, Sacramento, CA"],
    ["2027-10-21", "Bakersfield, CA"],
  ],
  "Preserve date-only dinner entries and their confirmed locations",
);
for (const node of dinnerNodes) {
  assert.equal(node["@type"], "Event");
  assert.equal(node.endDate, undefined);
  assert.equal(node.performer, undefined, "No unconfirmed dinner speakers");
  assertEventOrganizerUrl(node);
}

const profileEventGraph = buildPageStructuredData("/michael-njo-dds")?.["@graph"] as Array<Record<string, unknown>>;
const profileEventNodes = profileEventGraph.filter((node) => {
  const type = node["@type"];
  return type === "Event" || type === "EducationEvent";
});
// The live profile graph only includes remaining dates; an empty calendar is valid.
for (const node of profileEventNodes) {
  assertEventOrganizerUrl(node);
}
assert.ok(!JSON.stringify(augustEventNodes).includes("2026-04-10"), "Past April event must not remain in schema");
assert.ok(!JSON.stringify(augustEventNodes).includes("2026-07-17"), "Past July event must not remain in schema");
assert.ok(!JSON.stringify(augustEventNodes).includes("leadership-retreat"), "Past retreat must not remain in schema");

const mouthpiecePath = buildCommunityPostPath("mouthpiece-life-cycles-article");
const mouthpieceSchema = buildPageStructuredData(mouthpiecePath);
assert.ok(mouthpieceSchema, "Expected structured data for the Mouthpiece life-cycles community post");
const mouthpieceGraph = mouthpieceSchema["@graph"] as Array<Record<string, unknown>>;
const mouthpieceArticle = mouthpieceGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(
  mouthpieceArticle?.headline,
  "Mouthpiece Life Cycles Article — The Life Cycles of a Dentist: Are You Preparing for What Comes Next?",
);
assert.equal(mouthpieceArticle?.datePublished, "2026-12-31");
assert.equal(mouthpieceArticle?.articleSection, "Writing");
assert.ok(!JSON.stringify(mouthpieceSchema).includes("sold-out"), "Do not claim sold-out for a writing news post");
assert.ok(!JSON.stringify(mouthpieceSchema).includes("Registration"), "Do not add registration claims for a writing news post");
assert.ok(!JSON.stringify(mouthpieceSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a writing news post");

const farranReviewPath = buildCommunityPostPath("howard-farran-dentaltown-review");
const farranReviewSchema = buildPageStructuredData(farranReviewPath);
assert.ok(farranReviewSchema, "Expected structured data for the Howard Farran Dentaltown Review community post");
const farranReviewGraph = farranReviewSchema["@graph"] as Array<Record<string, unknown>>;
const farranReviewArticle = farranReviewGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(farranReviewArticle?.headline, "Howard Farran Dentaltown Review");
assert.equal(farranReviewArticle?.datePublished, "2026-12-10");
assert.equal(farranReviewArticle?.articleSection, "Press & Reviews");
assert.ok(!JSON.stringify(farranReviewSchema).includes("sold-out"), "Do not claim sold-out for a press review news post");
assert.ok(!JSON.stringify(farranReviewSchema).includes("Registration"), "Do not add registration claims for a press review news post");
assert.ok(!JSON.stringify(farranReviewSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a press review news post");

const nextLevelCeoPath = buildCommunityPostPath("dr-michael-njo-featured-on-next-level-ceo-tv");
const nextLevelCeoSchema = buildPageStructuredData(nextLevelCeoPath);
assert.ok(nextLevelCeoSchema, "Expected structured data for the Next Level CEO TV community post");
const nextLevelCeoGraph = nextLevelCeoSchema["@graph"] as Array<Record<string, unknown>>;
const nextLevelCeoArticle = nextLevelCeoGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(nextLevelCeoArticle?.headline, "Dr. Michael Njo Featured on Next Level CEO TV");
assert.equal(nextLevelCeoArticle?.datePublished, "2026-12-01");
assert.equal(nextLevelCeoArticle?.articleSection, "Community");
assert.ok(!JSON.stringify(nextLevelCeoSchema).includes("sold-out"), "Do not claim sold-out for a media news post");
assert.ok(!JSON.stringify(nextLevelCeoSchema).includes("Registration"), "Do not add registration claims for a media news post");
assert.ok(!JSON.stringify(nextLevelCeoSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a media news post");

const fortyOverFortyPath = buildCommunityPostPath("dental-lifestyles-40-over-40-2026");
const fortyOverFortySchema = buildPageStructuredData(fortyOverFortyPath);
assert.ok(fortyOverFortySchema, "Expected structured data for the Dental Lifestyles 40 Over 40 community post");
const fortyOverFortyGraph = fortyOverFortySchema["@graph"] as Array<Record<string, unknown>>;
const fortyOverFortyArticle = fortyOverFortyGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(fortyOverFortyArticle?.headline, "Dr. Njo Named a Dental Lifestyles 40 Over 40 Awardee for 2026");
assert.equal(fortyOverFortyArticle?.datePublished, "2026-10-23");
assert.ok(!JSON.stringify(fortyOverFortySchema).includes("sold-out"), "Do not claim sold-out for a recognition news post");
assert.ok(!JSON.stringify(fortyOverFortySchema).includes("Registration"), "Do not add registration claims for a recognition news post");
assert.ok(!JSON.stringify(fortyOverFortySchema).includes("Eventbrite"), "Do not invent Eventbrite language for a recognition news post");

const irreplaceablePath = buildCommunityPostPath("irreplaceable-leah-roling");
const irreplaceableSchema = buildPageStructuredData(irreplaceablePath);
assert.ok(irreplaceableSchema, "Expected structured data for the IrReplaceable community post");
const irreplaceableGraph = irreplaceableSchema["@graph"] as Array<Record<string, unknown>>;
const irreplaceableArticle = irreplaceableGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(irreplaceableArticle?.headline, "Dr. Njo recommends IrReplaceable by Leah Roling");
assert.equal(irreplaceableArticle?.datePublished, "2026-10-23");
assert.ok(!JSON.stringify(irreplaceableSchema).includes("sold-out"), "Do not claim sold-out for a book recommendation news post");
assert.ok(!JSON.stringify(irreplaceableSchema).includes("Registration"), "Do not add registration claims for a book recommendation news post");
assert.ok(!JSON.stringify(irreplaceableSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a book recommendation news post");

const spotlightPath = buildCommunityPostPath("backstage-business-spotlight-michael-njo");
const spotlightSchema = buildPageStructuredData(spotlightPath);
assert.ok(spotlightSchema, "Expected structured data for the Backstage Business Spotlight community post");
const spotlightGraph = spotlightSchema["@graph"] as Array<Record<string, unknown>>;
const spotlightArticle = spotlightGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(spotlightArticle?.headline, "Backstage Business Spotlight: Michael Njo");
assert.equal(spotlightArticle?.datePublished, "2026-09-21");
assert.ok(!JSON.stringify(spotlightSchema).includes("sold-out"), "Do not claim sold-out for a recognition news post");
assert.ok(!JSON.stringify(spotlightSchema).includes("Registration"), "Do not add registration claims for a recognition news post");
assert.ok(!JSON.stringify(spotlightSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a recognition news post");

const fatPath = buildCommunityPostPath("diana-fat-board-of-regents");
const fatSchema = buildPageStructuredData(fatPath);
assert.ok(fatSchema, "Expected structured data for the Diana Fat Board of Regents community post");
const fatGraph = fatSchema["@graph"] as Array<Record<string, unknown>>;
const fatArticle = fatGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(
  fatArticle?.headline,
  "Dr. Diana Fat appointed to the University of the Pacific Board of Regents",
);
assert.equal(fatArticle?.datePublished, "2026-08-28");
assert.ok(!JSON.stringify(fatSchema).includes("sold-out"), "Do not claim sold-out for a congratulations news post");
assert.ok(!JSON.stringify(fatSchema).includes("Registration"), "Do not add registration claims for a congratulations news post");
assert.ok(!JSON.stringify(fatSchema).includes("Eventbrite"), "Do not invent Eventbrite language for a congratulations news post");

const matchPath = buildCommunityPostPath("another-perfect-match");
const matchSchema = buildPageStructuredData(matchPath);
assert.ok(matchSchema, "Expected structured data for the Another perfect match community post");
const matchGraph = matchSchema["@graph"] as Array<Record<string, unknown>>;
const matchArticle = matchGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(matchArticle?.headline, "Another perfect match");
assert.equal(matchArticle?.datePublished, "2026-08-25");
assert.ok(!JSON.stringify(matchSchema).includes("sold-out"), "Do not claim sold-out for a news match post");
assert.ok(!JSON.stringify(matchSchema).includes("Registration"), "Do not add registration claims for a news match post");

const blueprintPath = buildCommunityPostPath("practice-blueprint-roseville-aug-2026");
const blueprintSchema = buildPageStructuredData(blueprintPath);
assert.ok(blueprintSchema, "Expected structured data for The Practice Blueprint dinner community post");
const blueprintGraph = blueprintSchema["@graph"] as Array<Record<string, unknown>>;
const blueprintArticle = blueprintGraph.find((node) => node["@type"] === "BlogPosting");
assert.equal(blueprintArticle?.headline, "The Practice Blueprint dinner");
assert.equal(blueprintArticle?.datePublished, "2026-08-28");
assert.ok(!JSON.stringify(blueprintSchema).includes("sold-out"), "Do not claim sold-out for a news recap post");
assert.ok(!JSON.stringify(blueprintSchema).includes("Registration"), "Do not add registration claims for a news recap post");
assert.ok(!JSON.stringify(blueprintSchema).includes("panel-of-experts-dinner-roseville"), "Do not reuse the August 14 dinner slug");

console.log(`Validated structured data for ${paths.length} routes.`);

const booksGraph = buildPageStructuredData("/books")?.["@graph"] as Record<string, unknown>[];
const editions = booksGraph.filter((node) => node["@type"] === "Book");
assert.equal(editions.length, 2, "The books hub must distinguish the two verified editions");
const secondEdition = editions.find((node) => node.bookEdition === "Second edition")!;
assert.ok(!("isbn" in secondEdition) && !("offers" in secondEdition) && !("publisher" in secondEdition), "ISBN, publisher and purchase offer belong on the paperback workExample, not the parent Book");
assert.ok(!("numberOfPages" in secondEdition), "Page counts live on workExample, not the parent Book");
assert.equal(secondEdition.datePublished, "2026-11-17", "Second Edition was published on Kindle on November 17, 2026");
assert.ok(!("bookFormat" in secondEdition), "Formats live on workExample, not the parent Book");
assert.deepEqual(secondEdition.sameAs, [
  "https://www.amazon.com/dp/B0HRL1C1LZ",
  "https://www.amazon.com/dp/0998174432",
]);
const workExamples = secondEdition.workExample as Record<string, unknown>[];
assert.equal(workExamples.length, 2, "Second Edition must advertise both paperback and Kindle");
const paperbackExample = workExamples.find((node) => node.bookFormat === "https://schema.org/Paperback");
const kindleExample = workExamples.find((node) => node.bookFormat === "https://schema.org/EBook");
assert.ok(paperbackExample, "workExample must include Paperback");
assert.ok(kindleExample, "workExample must include EBook");
assert.equal(paperbackExample!.isbn, "9780998174433");
assert.equal(paperbackExample!.datePublished, "2026-11-10");
assert.equal(paperbackExample!.numberOfPages, 279);
assert.deepEqual(paperbackExample!.identifier, { "@type": "PropertyValue", propertyID: "ASIN", value: "0998174432" });
assert.equal(paperbackExample!.url, "https://www.amazon.com/dp/0998174432");
assert.equal(kindleExample!.datePublished, "2026-11-17");
assert.equal(kindleExample!.numberOfPages, 273);
assert.deepEqual(kindleExample!.identifier, { "@type": "PropertyValue", propertyID: "ASIN", value: "B0HRL1C1LZ" });
assert.equal(kindleExample!.url, "https://www.amazon.com/dp/B0HRL1C1LZ");
assert.ok(!("isbn" in kindleExample!), "Kindle workExample has an ASIN, not an ISBN");
assert.ok(String(secondEdition.award).startsWith("#1 Best Seller in Dentistry"), "The verified bestseller milestone belongs on the Book");
const videoObjects = collectVideoObjects(booksGraph);
assert.equal(videoObjects.length, 1, "The books hub must carry exactly one VideoObject (the personal video, not the short trailer)");
const trailer = videoObjects[0];
assert.ok(trailer, "The books hub must include the Second Edition VideoObject");
assert.equal(trailer.name, "Dental Practice Transitions Handbook Second Edition");
assert.equal(trailer.duration, "PT2M6S");
assert.equal(trailer.uploadDate, "2026-12-08T04:33:04Z");
assert.equal(
  trailer.contentUrl,
  "https://michaelnjodds.com/videos/njo-handbook-second-edition-720p.mp4",
);
assert.equal(
  trailer.thumbnailUrl,
  "https://michaelnjodds.com/videos/njo-handbook-second-edition-poster.webp?v=2",
);
assert.ok(
  String(trailer.description).includes("Hy Smith") &&
    String(trailer.description).includes("Glenn Vo") &&
    String(trailer.description).includes("70% of collections"),
  "VideoObject description must cover Hy Smith, Dr. Glenn Vo, and the 70% of collections myth",
);
const firstEdition = editions.find((node) => node.bookEdition === "First edition")!;
const secondBookGraph = buildPageStructuredData("/resources/second-book")?.["@graph"] as Record<string, unknown>[];
const homeBookIds = (buildPageStructuredData("/")?.["@graph"] as Record<string, unknown>[]).filter((node) => node["@type"] === "Book").map((node) => node["@id"]);
assert.ok(secondBookGraph.some((node) => node["@type"] === "Book" && node["@id"] === secondEdition["@id"]), "Second Edition must use one @id across pages");
assert.deepEqual(homeBookIds.sort(), [firstEdition["@id"], secondEdition["@id"]].sort(), "Homepage must reuse the same edition @ids as the books hub");
const homeGraph = buildPageStructuredData("/")?.["@graph"] as Record<string, unknown>[];
const homepage = homeGraph.find((node) => String(node["@id"]).endsWith("#home"))!;
assert.equal(homepage["@type"], "WebPage", "A multi-purpose marketing homepage is not a single-person ProfilePage");
const person = homeGraph.find((node) => node["@type"] === "Person")!;
assert.ok(!(person.sameAs as string[]).some((url) => url.includes("amazon.com") || url.endsWith("institute.com/")), "Identity links must identify the person, not a book or employer");
