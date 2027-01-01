# Implementation Map

This document is the practical operating guide for changing `michaelnjodds.com`.

Use it when you need to answer:

- Where does this behavior live?
- Is this route static, data-driven, or client-heavy?
- What else must be updated if I add or rename a page?
- Which check will catch a regression?

Read this together with `AGENTS.md`. `AGENTS.md` defines invariants; this file explains how the implementation currently satisfies them.

## Architecture At A Glance

- Framework: Next.js App Router with TypeScript
- Delivery model: static-first marketing site
- Content model:
  - long-form resources come from `src/data/resource-articles.ts`
  - testimonials come from `src/data/testimonials.ts`
  - speaking/event listings come from `src/data/events.ts`
  - shared service-interest labels come from `src/data/service-interest-options.ts`
- SEO model:
  - metadata is centralized in `src/seo/metadata.ts`
  - canonical URL logic is centralized in `src/seo/canonical.ts`
  - route JSON-LD is centralized in `src/seo/route-structured-data.ts`
  - `robots.txt` and `sitemap.xml` are generated from helpers, not handwritten files
- Form model:
  - browser submits directly to Formspree
  - there are no internal API routes for lead capture
  - `GET/PATCH /api/photo-captions` is a caption QA overlay, not a form backend; `PATCH` requires `Authorization: Bearer $CAPTION_ADMIN_TOKEN`
  - shared validation, privacy acknowledgment, honeypot, and repeat-submit safeguards live in `src/lib/lead-form-validation.ts`
  - `NEXT_PUBLIC_SITE_ENV=dev` skips Formspree and Calendly sends via `src/lib/preview-leads.ts`
- Analytics model:
  - consent-gated Vercel Analytics, Google Analytics, and Hotjar are coordinated once from `src/app/layout.tsx`
  - the public preview site does not mount that manager

## Rendering Model

Most routes are server-rendered wrappers around page components. Interactive behavior is isolated to a small set of client components.

### Static server route wrappers

Most `src/app/**/page.tsx` files follow this pattern:

1. export `metadata` via `buildRouteMetadata(pathname)`
2. optionally render `<StructuredDataScript />`
3. render a page component from `src/components/pages/*`

Examples:

- `src/app/page.tsx`
- `src/app/resources/page.tsx`
- `src/app/contact/page.tsx`

### Fully static detail routes

The dynamic detail pages are not runtime-dynamic. They are prerendered at build time and unknown params should 404.

Current detail routes:

- `src/app/resources/[slug]/page.tsx`
- `src/app/testimonials/[slug]/page.tsx`

Key behaviors:

- both use `dynamicParams = false`
- both define `generateStaticParams()`
- both define `generateMetadata()`
- both resolve content from local data files

If you add a new data-driven detail route, keep this same pattern unless there is a deliberate product reason not to.

### Current client components

These are the main interactive islands and why they are client-side:

| File                                                        | Why it is client-side                                                         |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `src/components/layout/site-header.tsx`                     | `usePathname()` active nav state and mobile sheet menu                        |
| `src/components/pages/contact.tsx`                          | React Hook Form, validation, Formspree submission, `generate_lead` on success |
| `src/components/analytics/contact-success-lead-tracker.tsx` | Thank-you-page `generate_lead` safety net with form-id dedupe                 |
| `src/components/analytics/calendly-lead-tracker.tsx`        | Booking popup intercept and `event_scheduled` `generate_lead`                 |
| `src/components/pages/phillips-event.tsx`                   | React Hook Form, checkbox state, Formspree submission                         |
| `src/components/pages/testimonials.tsx`                     | client-side search and sort                                                   |
| `src/components/pages/dr-michael-njo-interview.tsx`         | share/copy interactions                                                       |
| `src/components/pages/michael-njo-dds.tsx`                  | tab state, gallery modal, query-param-driven tab selection, QA caption overlay |

If a route seems heavier than expected in the build output, start with this list.

## Route Inventory And Ownership

### Static public and indexable routes

`src/config/routes.ts` owns `STATIC_SITE_PATHS`, the public route inventory used by parity checks, and
`INDEXABLE_STATIC_SITE_PATHS`, the sitemap-safe subset.

Today that list includes:

- `/`
- `/michael-njo-dds`
- `/dr-michael-njo-interview`
- `/navigating-dental-insurance-podcast`
- `/testimonials`
- `/resources`
- `/dentalflix`
- `/phillips-event`
- `/contact`
- `/privacy`
- `/terms`

Important:

- `/contact/success` is intentionally not in `STATIC_SITE_PATHS`
- `/dentalflix` and `/phillips-event` remain public campaign/follow-up routes but are `noindex,follow` and omitted from the sitemap
- redirect-only routes do not belong in `STATIC_SITE_PATHS`

### Zoom shortcut

The dynamic handler at `src/app/zoom/route.ts` serves `/zoom` as a temporary, uncached redirect. Set `ZOOM_MEETING_ID` to the 9–11 digit meeting ID in the production project only and redeploy when the room changes. Anyone following the link can see the ID. Never configure an invitation URL or passcode. Guests obtain their passcode privately. Without a valid ID, and on previews, the destination is Zoom’s meeting entry page. Check the Location header without following it into a meeting.

### Legacy route handling

There are two legacy-route mechanisms:

1. full redirect mappings in `next.config.ts`
2. legacy testimonial slug aliases in `src/config/routes.ts`

The testimonial slug aliases are consumed by:

- `src/seo/metadata.ts`
- `src/seo/route-structured-data.ts`
- `src/components/pages/testimonial-detail.tsx`

If you rename a testimonial author and the generated slug changes, you may need both:

- a redirect in `next.config.ts`
- an alias in `src/config/routes.ts`

## Content Sources

### Resources

`src/data/resource-articles.ts` is the source of truth for:

- resource article slugs
- page titles and meta titles
- descriptions and keywords
- article body content
- FAQ content
- related links
- resource article ordering
- optional book-launch data, including authorship roles, release date, purchase/announcement links, and social/cover assets

The file also exports helpers used elsewhere:

- `buildResourceArticlePath(slug)`
- `getResourceArticleBySlug(slug)`
- `getResourceArticleByPath(pathname)`

Changing a resource article here automatically affects:

- `/resources/[slug]` route generation
- route metadata
- JSON-LD for resource articles
- sitemap entries for resource articles

The Dental Exit Blueprint is the current featured book-launch resource:

- slug: `dental-exit-blueprint`
- route: `/resources/dental-exit-blueprint`
- reusable launch UI: `src/components/book-launch-feature.tsx`
- cover asset: `public/dental-exit-blueprint-cover.jpg`
- social asset: `public/dental-exit-blueprint-social.jpg`

Book-launch resources are intentionally distinct from standard guidance articles. The home page and resources index feature the launch separately, while the older solo-authored `Dental Practice Transitions Handbook` resource remains visible.

Network recommendations use the optional `networkResource` payload in the same data file. `/resources#from-dr-njos-network` lists them separately from “Articles & guidance”; a homepage teaser links to the collection and its first recommendation. `src/components/network-resource-feature.tsx` renders the hub excerpt and the full, attributed recommendation on the generated detail route. The first entry, `/resources/the-unlocked-practice`, preserves Dr. Njo’s October 14, 2026 comments and Amazon destination. No cover is displayed because a verified cover asset was not supplied. Add future entries only with his recommendation and verified creator/link information, without empty categories or generated endorsements.

Network detail pages emit `BlogPosting` for Michael’s recommendation and a separate `Book` whose authors are the actual creators. Do not substitute `bookLaunch`, imply Michael authored the recommended book, or invent publication metadata. The collection automatically participates in existing metadata, sitemap, and route generation. `check:schema` checks the author roles, and `check:seo-http` verifies the rendered recommendation flow.

If you change a resource slug, add a redirect if the old URL has ever been public.

### Testimonials

`src/data/testimonials.ts` is the source of truth for testimonial content.

Important behaviors:

- `testimonials` is the raw source list
- `testimonialPages` is derived data
- testimonials are sorted newest-first by `publishedAt`, falling back to `receivedAt` when an exact publication date is unavailable
- `receivedAt` records when a review was supplied, never a guessed Google publication date; only `publishedAt` feeds publication-date schema
- Google and Alignable sources are identified on cards and details
- ties fall back to original array order
- slugs are generated from author names, with numeric suffixes for duplicates
- excerpts are generated automatically from quote text
- `NJO_TESTIMONIAL_INDEX_SLUGS` is the locked 16-slug hub that may receive the face+quote treatment
- `CONFIRMED_TESTIMONIAL_PORTRAITS` attaches a real photo only when one can be honestly matched; otherwise the card stays quote-only
- index cards show a 56px circle to the left of the name; story pages show 96px; never invent initials or letter avatars
- testimonial detail pages remain browseable but are `noindex,follow` and omitted from the sitemap; PTI owns detailed transition-proof search intent
- `/testimonials` remains indexable as the curated personal-site proof hub

This means author edits can change slugs. If you rename an author on an already-public testimonial:

1. inspect the old slug
2. preserve it via redirect and alias if needed
3. confirm metadata and structured data still resolve correctly

### Events

`src/data/events.ts` drives the event/news content on the Michael Njo profile page and also feeds event-related structured data through `src/seo/structured-data.ts`.

`getUpcomingEventPrograms(referenceDate)` orders cards by each program’s next remaining date and excludes completed programs. Event schema sorts individual dates across all programs. Neither operation mutates the editorial data.
`getPreviousEventPrograms(referenceDate)` groups past occurrences by program on the home page. The separate News archive marks the August 13 El Segundo dinner Sold Out and the August 27 Roseville dinner Completed.
The home and profile routes use
hourly ISR so date state refreshes without requiring a deployment. Current registration details hand off to PTI via
`registrationUrl` (seminar detail pages, or the PTI events hub when a program has no dedicated PTI route). Occurrence-level
fields such as speakers and date-gated pricing belong to a specific date. The
October 2, 2026 Sacramento seminar stays on the existing Mastering Your Dental Transition program
with its speakers and pricing but no public flyer; do not duplicate that date or add a news/community post for it.
The 2027 seminar calendar adds San Francisco on July 30, 2027 and Sacramento on October 15, 2027
as ordinary city-date occurrences. Do not add news/community posts for those dates, except Dr. Njo's
`/blog/pti-2027-seminar-series` announcement, which also archives his December 30, 2026 last-chance
social post. The $150 end-of-year offer ended December 31, 2026 and must not be presented as live.
Mastering Your Dental Transition seminar locations are city and state only,
with no venue or host firm in public program/occurrence prose (including titles, headlines, labels, and flyer alt text) and no occurrence `guestLabel`
(Dr. Njo, Nov 2 2026). Beyond the Chair is a `workshop`:
it retains The Phillips Group venue/address and its visible workshop badge. Seminars and workshops both emit
`EducationEvent`. Dinners and the Leadership Retreat may also name venues. Every Event `Place` includes a
city-only `PostalAddress` derived from the final city/state pair in its location, never a street or suite;
the builder throws if that pair cannot be parsed. Place names retain their published location wording.
Every emitted Event `organizer` is an Organization with `name` and `url`. PTI-hosted programs use
`https://practicetransitionsinstitute.com/`; named conference/webinar hosts supply their own canonical URL
in `events.ts`. Unconfirmed dinners still omit `organizer`.
News-tab copy in `src/components/pages/michael-njo-dds.tsx` and recaps in `src/data/community-posts.ts` must not advertise
completed dinners as upcoming.
`src/lib/profile-tabs.ts` keeps `?tab=news`, direct news-section hashes, browser history, and unrelated campaign query
parameters aligned.

If event details change, check:

- `src/components/pages/michael-njo-dds.tsx`
- `src/components/pages/home.tsx`
- `src/components/events/event-occurrence-details.tsx`
- `src/seo/structured-data.ts`
- `src/data/community-posts.ts`

### Media

Theme colours in `src/app/globals.css` are bare HSL channels (`212 64% 24%`), and `tailwind.config.ts` wraps them in `hsl(var(--x) / <alpha-value>)`. Keep that format: with full `hsl(...)` values Tailwind silently drops every opacity utility such as `bg-brand/10` or `border-border/70`.

Phone button labels wrap instead of overflowing (`src/components/ui/button.tsx`); from `sm` up they stay on one line.

`src/data/media.ts` is the source of truth for editorial photos. `layoutVariant` and display `width`/`height` must match the visually oriented file, including EXIF rotation. For example, `three-person-event.jpg` has a landscape JPEG pixel matrix but an EXIF rotation that makes the displayed photo portrait, so its display dimensions are explicitly 3024×4032. Mosaic grid frames derive their aspect ratio from those display dimensions and use `object-contain` by default; opt into `objectFit: "cover"` only when a crop is intentional and visually reviewed. Gallery `layoutMode="columns"` uses intrinsic image dimensions. Home hero slides explicitly preserve the complete image and do not zoom during transitions, so people and book covers are not clipped at variable breakpoints. Interactive galleries reveal controls without scaling the underlying photo. GPR/education bands preserve their complete 4:3 source media.

Remote Cloudinary images live on `res.cloudinary.com/dhqpqfw6w`. Local originals live in `src/assets/media/`. News-tab assets in `public/media/` include the Dental Lifestyles 40 Over 40 honor (`dental-lifestyles-40-over-40-honoree-2026.webp`, `#dental-lifestyles-40-over-40-2026`), the IrReplaceable recommendation (`irreplaceable-leah-roling-dr-njo.webp`, `#irreplaceable-leah-roling`), the Backstage Business Spotlight (`backstage-business-spotlight-michael-njo.webp`, `#backstage-business-spotlight-michael-njo`), the Diana Fat Board of Regents congratulations (`diana-fat-board-of-regents.webp`, `#diana-fat-board-of-regents`), The Practice Blueprint dinner recap (`poe-roseville-aug-2026.webp`, `#practice-blueprint-roseville-aug-2026`), the Another perfect match photos (`bill-mikki-porch.webp`, `bill-mikki-trio.webp`, `#another-perfect-match`), the Beyond the Chair flyer (`promotional-flyer-dental-strategies.webp`, `#beyond-the-chair-anaheim`), and Panel of Experts dinner photos. The Next Level CEO TV news post (`#dr-michael-njo-featured-on-next-level-ceo-tv`) uses the existing site headshot at `/dr-njo-headshot-2026.webp`. On the shared October 23 date, the Dental Lifestyles 40 Over 40 honor renders first in the News tab of `src/components/pages/michael-njo-dds.tsx`, then IrReplaceable.

The interview player and `VideoObject` schema share `src/data/interview-video.ts`. Use the Cloudinary transformed MP4 (`q_auto:good,w_1280`) plus poster frame, not the ~100 MB source file. The BoomCloud guest episode on The Navigating Dental Insurance Podcast is a separate page at `/navigating-dental-insurance-podcast`, with official Apple Podcasts embed constants in `src/data/podcast-episode.ts`. Do not merge it into the Farokh Jiveh interview route.

Dr. Njo's personal Second Edition intro lives on `/books` (Second Edition feature, `#book-trailer`, `scroll-mt-28`). Playback, poster, captions, and the `/books` `VideoObject` fields share `src/data/book-trailer.ts`. The native player uses the 720p MP4 in `public/videos/`, the `?v=2` WebP poster, and English VTT captions. The recut 31-second trailer (`secondEditionTrailer`, `#second-edition-trailer`) plays below it, music only, with no `VideoObject`. Do not restore the original cut, `#book-trailer-short`, or the retired "right time to buy" poster. Second Edition cover art on `/books` and `/resources` carries the `BestSellerBadge` ribbon; a linked `BestSellerHeroBadge` ("#1 Best Seller in Dentistry", Amazon Kindle URL) sits next to the `/books` hero title and on the home/About handbook mentions. `check:media` enforces this. The `/books` "Book coverage and features" list stays a simple list so a Press & Reviews card can slot in without restructuring the page.

Profile gallery captions and confirmed names may still exist on `EditorialMediaAsset` in `src/data/media.ts` for inventory. Those inventory captions are not rendered. Reviewed captions saved through `GET/PATCH /api/photo-captions` (Njo dashboard Photos tab) display on the profile mosaic and lightbox via `qaCaptions`. Persistence lives in `src/lib/photo-caption-store.ts` (Vercel Runtime Cache, one-year TTL, in-memory fallback). Loads **replace** memory from cache; empty/whitespace save unpublishes that id. The catalog is published website photos plus emailed `public/media` extras, not a Gmail dump. Hero slides, community-post images, resource hero/inset images, and the interview quote image stay caption-free. Do not reintroduce name bars (`PhotoNameOverlay`) or inventory `asset.caption` / `selectedImage.caption`. Testimonial author `figcaption`s stay. Keep accurate `alt` text. The tuxedo-and-medallion portrait alt text names Dr. Allen Budenz. The office leadership photo alt names Nader Nadershahi without naming the startup. `scripts/check-media.ts` asserts inventory captions stay hidden and that the QA overlay plus store replace-on-load are wired. `scripts/check-photo-captions.ts` asserts save, reload, edit, and unpublish. See `docs/photo-caption-qa.md`.

`sharedUpdateImages` in `src/data/media.ts` holds the September 2026 photo set Dr. Njo supplied by email (July 2026 San Francisco seminar, Dugoni Business Club symposium/alumni/lunch/golf photos, the Alumni Association gala table, Backstage Retreat 2026 book signing and Disney World, the Dallas Launch Pod session, the FOUND book launch with Dr. Anissa Broussard, the Dental Lifestyles Magazine Summer 2026 feature, and the handbook second-edition "Coming Soon" graphic) plus the photos that previously lived only on the PTI site. Files are in `public/media/` (WebP, long edge ≤1600px, EXIF orientation applied). Both sites publish the same photo set and the same testimonials; mirror any addition to `enzo-prism/pti`.

The upcoming book is the expanded second edition of *Dental Practice Transitions Handbook* (`/resources/second-book`, `resource-articles.ts`): same title and subtitle, new foreword by Dr. Glenn Vo, new advisor material, new appendices. `heroImage` on the article renders the Coming Soon graphic, and `/resources` shows the same pictorial above the book/PTI cards via `secondEditionAnnouncementImage`. The confirmed launch date is November 17, 2026. Keep prelaunch wording until release details are verified; the Second Edition Kindle purchase URL is not yet confirmed. Do not substitute the first-edition destination.

### Shared lead-intake options

`src/data/service-interest-options.ts` is shared by:

- `src/components/pages/contact.tsx`
- `src/components/pages/phillips-event.tsx`

If service-interest labels change, update them here instead of editing both forms separately.

## SEO System

### Metadata

`src/seo/metadata.ts` is the canonical source for route-level metadata.

Key functions:

- `buildPageTitle(pathname)`
- `buildPageDescription(pathname)`
- `buildOpenGraphType(pathname)`
- `buildPageKeywords(pathname)`
- `buildRouteMetadata(pathname)`

Most route files should call `buildRouteMetadata()` rather than assembling metadata inline.
The shared Open Graph and Twitter image is configured once in `src/config/site.ts` via `SOCIAL_SHARE_IMAGE`, then reused by both metadata and structured-data helpers.

### Canonical URLs

`src/seo/canonical.ts` owns:

- pathname normalization
- canonical URL generation
- redirect-location computation for canonical host/protocol/slash behavior

If canonical behavior changes, inspect these together:

- `src/seo/canonical.ts`
- `src/config/site.ts`
- `next.config.ts`
- `scripts/check-redirects.ts`

### Structured data

Route JSON-LD is emitted through `src/components/structured-data-script.tsx` and assembled in `src/seo/route-structured-data.ts`.

Current route categories with JSON-LD:

- home
- Michael Njo profile page
- interview page
- Navigating Dental Insurance Podcast guest episode
- resources index
- resource detail pages
- testimonials index
- testimonial detail pages
- contact
- contact success

Resource articles normally emit `BlogPosting`. A resource with `bookLaunch` data instead emits launch-specific `NewsArticle` plus `Book` nodes. The `Book` node keeps lead-author and contributor roles separate and must not add unverified ISBN, publisher, rating, pricing, or bestseller claims.

Current metadata-only routes:

- `/dentalflix`
- `/phillips-event`

Both are intentionally `noindex,follow` campaign routes. If either becomes a durable, evidence-complete evergreen
page, remove it from `NOINDEX_STATIC_SITE_PATHS` and add structured data through `buildPageStructuredData()` rather
than adding ad hoc inline schema.

### Robots and sitemap

These are generated code paths, not static files:

- `src/app/robots.ts` -> `src/seo/robots-data.ts`
- `src/app/sitemap.ts` -> `src/seo/sitemap-data.ts`

If you add an indexable static route, update `STATIC_SITE_PATHS` and ensure it is not in
`NOINDEX_STATIC_SITE_PATHS` so sitemap and checks stay aligned.

## Primary CTAs (Contact and Booking)

The site drives two main actions: booking a call and contacting Dr. Njo.

- Booking is the lead (primary, filled) action site-wide. It is a `BookingButton`
  (`src/components/booking-button.tsx`) that renders an `<a href={BOOKING_URL}>` (or a passed
  `href`) for no-JS and CTA checks. `CalendlyLeadTracker` intercepts a primary click only when the
  official popup API is already loaded; otherwise the native new-tab link proceeds. On the preview
  site it renders a `type="button"` control with no Calendly href so modified clicks cannot open
  live scheduling.
- Calendly URLs live only in `src/config/site.ts`. Every CTA imports a shared constant — never
  hardcode the link. `check:contact-ctas` enforces this. Two links exist today:
  - `BOOKING_URL`: general 30-minute intro call (default for `BookingButton`).
  - `DSO_PRICING_BOOKING_URL`: focused DSO pricing discussion call.
- The Content Security Policy in `next.config.ts` allows those official widget origins
  (`CALENDLY_ASSETS_ORIGIN` plus `CALENDLY_MESSAGE_ORIGINS`) so the popup can load instead of
  always falling back to a new tab. `check:redirects` asserts those hosts remain in CSP.
- The DSO pricing CTA is a dedicated `DsoPricingCallout` (`src/components/dso-pricing-callout.tsx`).
  It is intentionally scoped to selling/valuation contexts — the home page, the contact page, and
  the `/michael-njo-dds` overview — rather than placed site-wide like the intro-call button.
- Contact (`/contact`) remains a first-class secondary (outline) action next to booking.
- The 404 page keeps "Back to home" as its primary recovery action, with booking offered alongside.

If you add a new page with CTAs, lead with `<BookingButton />` and place the contact action as an
outline button next to it to stay consistent. Add `<DsoPricingCallout />` only where a DSO sale is
contextually relevant.

## Forms And Payloads

There are exactly two submission forms:

- `src/components/pages/contact.tsx`
- `src/components/pages/phillips-event.tsx`

Both submit directly to Formspree with `Accept: application/json`.

When `NEXT_PUBLIC_SITE_ENV=dev`, `postFormspreeEndpoint()` returns `"preview"` without fetching Formspree, the UI still shows the success state plus “Preview site: this form isn't sent.”, and `assertOutboundLeadsAllowed()` is the guard for any future server-side send. Calendly clicks are intercepted by `PreviewLeadGuard`.

### Contact form payload

Backend endpoint: `https://formspree.io/f/manaywyw`

Fields sent:

- `name`
- `email`
- `phone`
- `practice_city`
- `practice_website` when present
- `services_interested`
- `message`
- `_subject`
- `_replyto`

Success behavior:

- redirect to `/contact/success`

### Phillips event form payload

Backend endpoint: `https://formspree.io/f/mdalbpae`

Fields sent:

- `name`
- `email`
- `phone`
- `practice_city`
- `practice_website` when present
- `services_interested`
- `additional_notes` when present
- `_subject`
- `_replyto`

Success behavior:

- in-page success state

### Form rules

- Keep submissions browser-to-Formspree unless there is an intentional backend migration
- If you change payload field names, update `docs/forms-and-backends.md`
- `/contact/success` must remain noindex and must not enter the sitemap

## Analytics And Runtime Config

### Runtime config

`src/config/site.ts` owns:

- `SITE_URL`
- `PREFERRED_HOSTNAME`
- `CANONICAL_PROTOCOL`
- `CANONICAL_ORIGIN`
- `siteRuntime.gaId`
- `siteRuntime.hotjarId`
- `siteRuntime.hotjarSv`

The env helper intentionally trims whitespace. Do not remove that behavior without understanding the production-history reason for it.

### Analytics

`src/app/layout.tsx` owns:

- `metadataBase`
- favicon metadata
- Vercel Analytics mount
- Consent-gated GA and Hotjar loading
- `CalendlyLeadTracker` (booking popup + `event_scheduled` lead events)

`src/lib/ga4.ts` owns allowlisted `generate_lead` params, canonical-host/consent checks, and
sessionStorage dedupe. The thank-you safety net requires a successful Formspree marker less than 10 minutes old; direct visits do not count. Contact Formspree success and the `/contact/success` safety net share
`form_id=contact`. Calendly fires only on `event_scheduled`, and its widget assets warm only after
booking intent.

Future changes should preserve the single-mount model. Do not add a second measurement ID.

## Verification And What Each Check Catches

`npm run check:parity` runs all of the following:

- `typecheck`
  - catches TypeScript regressions
- `lint`
  - catches ESLint and Next lint issues
- `check:testimonials`
  - validates that testimonial content does not include known off-topic Fred/Heppner or Liz Armato reviews
- `check:events`
  - validates date-aware event filtering at injected reference dates, multi-day event boundaries, source immutability, PTI registration handoff for Beyond the Chair, and that completed Roseville dinner copy stays in the past tense. The MYDT city-only guard allowlists occurrence city/state format, prohibits guest labels, and scans program `title`, `description`, `locationLabel`, fallback `nextDateLabel`/`timeLabel`, and occurrence `location`, `guestLabel`, `headline`, `flyerImageAlt`, `dateLabel`, `timeLabel`, and `pricing.earlyBirdDeadlineLabel` for venues, firms, and streets after NFKC, format-character removal, Unicode-space/punctuation normalization, whitespace collapse, and lowercasing. Only leading `st` (Saint) and trailing `ct` (Connecticut) tokens in city/state text are exempt from ambiguous street-suffix checks; explicit street/firm matches still fail, including city-shaped `Katella Ave, CA`. Speaker names/titles and both program/occurrence highlights are excluded because people/alumni mentions are not venues. Date/time ISO values, phones, URLs, asset paths, and IDs are not prose; category/status are enums, while schedule/completed-event labels are computed.
- `check:events-mutants` (included in `check:parity`; also a manual `workflow_dispatch` job)
  - copies `src` into a temp sandbox, writes `owner.pid` via temp+rename, and proves news-polish and seminar venue-evasion mutants fail `check-events`, while an MYDT speaker named Dr. Anna Phillips and a Dugoni-alumni highlight still pass. It mutates sandbox `events.ts` as well as React files, re-seeds between cases, and verifies the repository originals are unchanged. The full suite took about 77 seconds locally, below the two-minute parity threshold. Checks are spawned as `node --import tsx` (no tsx wrapper). A timeout, signal, null status, or exit `>= 128` is an error, never a required kill; stderr must include the expected assertion text. SIGINT/SIGTERM cleanup is best-effort (kill the child, then remove the active dir). Leftovers are swept on the next start: dead owners immediately; empty, garbled, EPERM/other-user, and ownerless dirs only after 30 minutes. Dirs that throw an unknown sweep error are kept, not swept. `NEWS_POLISH_MUTANT_PROOF` is unused (the built-in interrupt self-test was removed). `NEWS_POLISH_MUTANT_CHILD_TIMEOUT_MS` overrides the 60s child cap.
- `check:irreplaceable-ax`
  - starts the production server, waits for `document.readyState === "complete"` plus the target selector via `Runtime.evaluate`, then asks Chrome for the IrReplaceable `h1` accessible name. Asserts every News card date before `#upcoming-events` is a visible `13px` `<p>` at 1280, 768 and 390px, including opacity, color, scale and nested elements (`ubuntu-latest` ships Google Chrome). Cleans up its `/tmp` profile.
- `check:media`
  - validates EXIF display dimensions, unmanaged cover crops, no inventory captions or name bars on public surfaces, QA overlay wiring, that the caption store replaces memory from cache on load, and pinned sha256 bytes plus OG alt for the IrReplaceable cover and link-preview JPEG (30-300 KB). Regenerate that JPEG with `npm run generate:irreplaceable-og`.
- `check:photo-captions`
  - validates that a caption edit survives save, a fresh load, a second edit, a second photo, and unpublish without losing other saved captions
- `check:forms`
  - validates that contact and event submissions still use the intended Formspree endpoints
- `check:preview-site`
  - validates `NEXT_PUBLIC_SITE_ENV=dev` gates: noindex robots, production canonical lock, analytics/form skips, preview banner, and no API mailers
- `check:contact-ctas`
  - validates that consultation CTAs route to `/contact`, that the public email/phone stay aligned, that both Calendly links (`BOOKING_URL` and `DSO_PRICING_BOOKING_URL`) are pinned and referenced only through `src/config/site.ts` (never hardcoded elsewhere). Also asserts the header, footer, and contact page each surface the `BookingButton`.
- `build`
  - catches App Router, prerender, and build-time failures
- `check:route-head-snapshots`
  - validates important route titles, descriptions, canonical URLs, and OG types
- `check:schema`
  - validates JSON-LD exists on expected routes and blocks forbidden review/rating types; checks every event Place has an exact city/state/country PostalAddress without streetAddress, including Anaheim for Beyond the Chair and Sacramento for Frank Fat's, preserves workshop EducationEvent typing, and requires every emitted Event organizer to include `name` and `url`
- `check:sitemap`
  - validates indexable sitemap coverage and ensures campaign, testimonial-detail, and `/contact/success` URLs are excluded
- `check:seo-http`
  - runs `next start`, fetches live `robots.txt` and `sitemap.xml`, and validates served SEO output
- `check:api-security`
  - runs `next start` with and without a test `CAPTION_ADMIN_TOKEN`; validates caption `PATCH` auth (401 without/with a wrong token, 503 when unconfigured), that `GET` stays public, and that only the real `google<token>.html` verification file is served
- `check:robots`
  - validates robots rule shape and sitemap reference
- `check:redirects`
  - validates canonical and legacy redirect behavior

If your change touches routing, SEO, forms, analytics, or config, run the full parity suite.

## Change Playbooks

### Add a new static public page

1. Create `src/app/<route>/page.tsx`
2. Create or reuse a page component in `src/components/pages/`
3. Add metadata support through `buildRouteMetadata()`
4. Add structured data support if the route should emit JSON-LD
5. Add the route to `STATIC_SITE_PATHS` if it should be indexable
6. Update route documentation in `README.md` if public route surface changed
7. Run `npm run check:parity`

### Add a new resource article

1. Add the article object in `src/data/resource-articles.ts`
2. Confirm slug, meta title, description, FAQ, and related links are complete
3. Run `npm run check:parity`

No route file changes are needed if the article follows the existing schema.

For a featured book launch, also:

1. Add a complete `bookLaunch` payload and verified cover/social assets
2. Keep lead-author and contributor roles explicit in copy and schema
3. Add assertions to `scripts/check-schema.ts` for the launch-specific `Book` and `NewsArticle` nodes
4. Confirm the home/resources feature does not replace an existing book resource

### Add or rename a testimonial

1. Update `src/data/testimonials.ts`
2. Check whether the slug changes
3. If the old slug was public, add redirect and alias coverage
4. Run `npm run check:parity`

### Change a form

1. Update the form schema and UI
2. Update Formspree payload mapping
3. Update `docs/forms-and-backends.md`
4. If shared intake labels changed, update `src/data/service-interest-options.ts`
5. Run `npm run check:parity`

### Change photo caption QA

1. Keep catalog honesty in `src/lib/photo-captions.ts` (published website photos, not a Gmail dump)
2. Persist through `src/lib/photo-caption-store.ts` with replace-on-load, never merge
3. Empty/whitespace save must unpublish that id
4. Update `docs/photo-caption-qa.md`
5. Run `npm run check:media` and `npm run check:photo-captions` (or full `check:parity`)

## Known Sharp Edges

- `/about` is still recognized in metadata helpers for historical parity, but the public route is `/michael-njo-dds`
- only `https://res.cloudinary.com/dhqpqfw6w/**` is whitelisted for remote `next/image` usage in `next.config.ts`
- dynamic detail routes are static-only; unknown params should stay 404s
- metadata and structured data are centralized on purpose; avoid per-page bespoke logic unless the route genuinely breaks the shared pattern

October 14, 2027: Panel of Experts Dinner at Frank Fat's Restaurant, Sacramento. Only date and venue are confirmed; preserve the date-only schema and "Details to follow" status until more details are approved.

## October 23 backlog reconciliation

The Peninsula Dental Society merger message uses the actual TPDS photo and Dr. Njo's September 17 supplied copy at `/blog/peninsula-dental-society-merger` and the profile News tab. The October 23 article date is the publication/preparation date, not a merger date. No attendee names or merger date are inferred.

SEO/AEO release details and verification: [`docs/seo-aeo-release-2026-11-06.md`](seo-aeo-release-2026-11-06.md).
