# AGENTS.md

This file gives future Codex sessions a fast, repo-specific operating map for `michaelnjodds.com`.

For implementation workflow details, also read `docs/implementation-map.md`. `AGENTS.md` is the high-level guardrail doc; `docs/implementation-map.md` is the “how this codebase is actually wired” doc.

## What This Project Is

- Public marketing site for Michael Njo, DDS.
- Next.js App Router rebuild of a legacy site with parity expectations.
- Production host is `https://michaelnjodds.com`.
- Public client preview is `https://dev.michaelnjodds.com` (separate Vercel project, long-lived `dev` branch, `NEXT_PUBLIC_SITE_ENV=dev`).
- The goal is not “make it nicer at any cost”; it is “ship safely without breaking route, SEO, analytics, redirect, or form behavior”.

## Non-Negotiable Invariants

- Preserve canonical host behavior: `www` redirects to apex and `http` redirects to `https`.
- Preserve route parity for all public pages and legacy redirects.
- Preserve SEO parity:
  - metadata generation stays centralized
  - JSON-LD stays route-aware
  - `robots.txt`, `sitemap.xml`, and `llms.txt` remain accessible
  - `/contact/success` must not become indexable
- Preserve form behavior:
  - forms submit directly to Formspree
  - there are no internal API routes for form submission
- Preserve analytics behavior:
  - one consent manager is mounted in the root layout
  - analytics run only on the canonical production host (plus `*.vercel.app` previews opened with `?analytics_test=1`, GA only, in debug mode)
  - Google Analytics is opt-out: it loads unless the visitor declines, with Google Consent Mode v2 defaulting `analytics_storage` to denied for EEA/UK/CH and granted elsewhere; ad consent types are always denied
  - Hotjar and Vercel Analytics load only after the visitor selects **Allow analytics**
  - conversion events must never include submitted form values or other personal data
- Preserve preview-site isolation when `NEXT_PUBLIC_SITE_ENV=dev` (unset or `production` must match live):
  - noindex everywhere (`X-Robots-Tag`, meta robots `noindex,nofollow`, `robots.txt` `Disallow: /` and no sitemap line)
  - canonical, Open Graph, and `metadataBase` URLs stay `https://michaelnjodds.com`
  - GA4, Hotjar, Vercel Analytics, and the consent banner do not load
  - forms and Calendly do not send real leads or email; preview booking CTAs are buttons with no live scheduling href
  - a “Preview site, not live” pill links to the live site

## Runtime and Tooling

- Package manager: `npm`
- Required Node runtime: `24.x`
- Use `.nvmrc` or the `engines` field in `package.json` to align local work with Vercel/CI.
- Main quality gate: `npm run check:parity`

## Repo Map

- `src/app/layout.tsx`
  - Root layout
  - Mounts the single global analytics consent manager (skipped on the preview site)
  - Mounts the preview-site banner and booking intercept when `NEXT_PUBLIC_SITE_ENV=dev`
- `src/components/analytics-consent.tsx`
  - Opt-out Google Analytics (Consent Mode v2) and opt-in Vercel Analytics and Hotjar, production host only
- `src/lib/analytics-events.ts`
  - Shared non-sensitive conversion-event interface
- `src/config/site.ts`
  - Canonical site URL and runtime analytics IDs
  - `isPreviewSite` / `NEXT_PUBLIC_SITE_ENV=dev`: public preview at `dev.michaelnjodds.com`; canonical URLs stay on production
  - `BOOKING_URL`: single source of truth for the general Calendly intro-call link
  - `DSO_PRICING_BOOKING_URL`: single source of truth for the DSO pricing-call link
  - Calendly popup widget URLs, postMessage origins, and `CALENDLY_ASSETS_ORIGIN` (the only files allowed to contain `calendly.com` as a string are `src/config/site.ts`; `next.config.ts` imports those constants into CSP)
  - Environment variable parsing trims whitespace, which is intentional
- `src/lib/preview-leads.ts`
  - Preview-site Formspree skip, success notice copy, and `assertOutboundLeadsAllowed()` for any future server send
- `src/lib/ga4.ts`
  - Allowlisted, consent-gated `generate_lead` helper and sessionStorage dedupe
- `src/components/booking-button.tsx`
  - Reusable primary "Book a call" CTA used site-wide; renders `<a href={BOOKING_URL}>` (or a passed `href`)
- `src/components/analytics/calendly-lead-tracker.tsx`
  - Root-layout client island: warms the official widget only on booking intent, opens the popup when ready, otherwise leaves the new-tab link alone, and records `generate_lead` only on `event_scheduled`
- `src/components/analytics/contact-success-lead-tracker.tsx`
  - Thank-you-page safety net for the contact-form `generate_lead` (same `form_id=contact` dedupe key)
- `src/components/dso-pricing-callout.tsx`
  - Scoped DSO pricing CTA card (home, contact, and `/michael-njo-dds` only); opens `DSO_PRICING_BOOKING_URL`
- `next.config.ts`
  - canonical redirects
  - legacy redirects
  - global security headers, including a Content Security Policy that allows official Calendly popup widget assets via the `src/config/site.ts` constants
  - preview-site `X-Robots-Tag: noindex, nofollow` when `NEXT_PUBLIC_SITE_ENV=dev`; disable the Vercel toolbar with `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` on the preview project (a response `x-vercel-skip-toolbar` header is not honored)
- `src/config/routes.ts`
  - static route inventory and redirect metadata used by checks
- `src/seo/*`
  - metadata, robots, sitemap, structured data generation
  - Book-launch resources use route-specific social images plus separate `Book` and `NewsArticle` schema nodes
- `src/data/testimonials.ts`
  - source of truth for `/testimonials` quotes, slugs, and optional confirmed portraits
  - `NJO_TESTIMONIAL_INDEX_SLUGS` is the locked 16-slug hub; attach a circle only when `CONFIRMED_TESTIMONIAL_PORTRAITS` has a real photo
  - index 56px circle left of the name; story 96px; quote-only with no initials when a face is not confirmed
- `src/components/testimonials/testimonial-portrait.tsx`
  - shared 56px/96px circle used by the testimonials index, featured cards, and story pages
- `src/data/resource-articles.ts`
  - source of truth for `/resources/[slug]` content, SEO fields, article slugs, and optional book-launch data
  - `networkResource` holds recommendations from Dr. Njo’s network: actual authors, destination URL, recommendation date, audience, topics, and his exact attributed comments. Keep these separate from `bookLaunch` and authored guidance. The first is `/resources/the-unlocked-practice`; Michael recommends it, while Monica Cappelli, Anthony Jurjevic, and Duane Tinker wrote the book. Never invent a cover, rating, publisher, or release date.
- `src/data/media.ts`
  - editorial photo inventory, display dimensions, `layoutVariant`, and Cloudinary/local dimensions for the profile mosaic and gallery
  - display dimensions must reflect EXIF orientation, not only the JPEG pixel matrix; `three-person-event.jpg` is a 3:4 portrait stored as a rotated 4:3 JPEG
  - mosaic media defaults to preserving the full image; use `objectFit: "cover"` only for a deliberate, reviewed crop
  - inventory `caption` fields stay hidden until a caption is saved through `GET/PATCH /api/photo-captions`. The Njo dashboard Photos tab is the editor. Saved captions render on the profile mosaic/lightbox via `qaCaptions`. Empty/whitespace save unpublishes. Do not render inventory captions, name bars, or `PhotoNameOverlay`. Hero slides stay caption-free. Keep accurate `alt` text. See `docs/photo-caption-qa.md`.
  - `sharedUpdateImages` is the September 2026 photo set from Dr. Njo plus the photos mirrored from the PTI site; both sites carry the same photos and testimonials, so mirror additions to `enzo-prism/pti`
  - `secondEditionAnnouncementImage` is the handbook second-edition launch graphic (`/media/handbook-second-edition-cover.webp`, the "Coming Soon" ribbon removed after the Nov 17, 2026 release; its id stays `handbook-second-edition-coming-soon` so saved captions keep working) used on `/books`, `/resources` and the `/resources/second-book` hero
- `src/components/media/editorial-mosaic.tsx`
  - grid tiles derive their aspect ratio from each asset's display dimensions and preserve the full image by default; `layoutMode="columns"` uses intrinsic width/height
  - optional `qaCaptions` overlay shows only captions saved through `/api/photo-captions`
- `src/lib/photo-captions.ts`
  - catalog for the dashboard Photos tab: `allEditorialImages` plus emailed `public/media` extras already on the site (not a Gmail dump)
- `src/lib/photo-caption-store.ts`
  - live-caption persistence: Vercel Runtime Cache (one-year TTL) plus `globalThis` fallback
  - `loadLiveCaptionMap()` replaces memory from cache (`replaceMemory`); do not merge cache into memory or unpublished keys can resurrect
  - empty/whitespace caption deletes that id; `saveLiveCaption` writes memory then cache
- `src/app/api/photo-captions/route.ts`
  - `GET` lists emailed/website photos; `PATCH { id, caption }` saves (max 500 chars) or unpublishes; CORS for the dashboard and localhost
  - `PATCH` requires `Authorization: Bearer $CAPTION_ADMIN_TOKEN` (`src/lib/caption-admin-auth.ts`, SHA-256 + `timingSafeEqual`); with no token of at least 32 characters configured it returns `503`, so caption editing fails closed
- `docs/photo-caption-qa.md`
  - operating guide for catalog honesty, store, API, editor dirty-vs-live, tests, and production smoke
- `src/components/media/hero-slideshow.tsx`
  - mobile frame is `aspect-[4/3]`; slides preserve the complete image by default and do not zoom-crop during transitions
  - do not show caption or eyebrow copy under the image; slide controls stay in a slim bar so faces stay uncovered
- `src/data/interview-video.ts`
  - Cloudinary playback and poster URLs for `/dr-michael-njo-interview`
- `src/data/book-trailer.ts`
  - Self-hosted 720p MP4, `?v=2` WebP poster, and English VTT captions for Dr. Njo's Second Edition intro on `/books` (`#book-trailer`). The recut 31-second trailer (`secondEditionTrailer`, `#second-edition-trailer`) follows it; its opening keeps the book cover on screen. The original cut stays retired.
- `src/components/best-seller-badge.tsx`
  - Cover ribbon on Second Edition announcement art; linked `#1 Best Seller in Dentistry` hero badge (Amazon Kindle URL) beside the `/books` title and on home/About handbook mentions
- `src/data/podcast-episode.ts`
  - Official Apple Podcasts embed and listings for `/navigating-dental-insurance-podcast`
- `src/data/resource-articles.ts`
  - includes `/resources/second-book`: the expanded second edition of *Dental Practice Transitions Handbook* (same title/subtitle, foreword by Dr. Glenn Vo, new advisor material and appendices). Optional `heroImage` renders on the article detail page. The confirmed launch date is November 17, 2026. Keep prelaunch wording until release details are verified; the Second Edition Kindle purchase URL is not yet confirmed. Do not substitute the first-edition destination.
- `src/components/pages/michael-njo-dds.tsx`
  - News tab copy, the Next Level CEO TV feature (`/dr-njo-headshot-2026.webp`, `#dr-michael-njo-featured-on-next-level-ceo-tv`), the Dental Lifestyles 40 Over 40 honor (`public/media/dental-lifestyles-40-over-40-honoree-2026.webp`, `#dental-lifestyles-40-over-40-2026`), the IrReplaceable recommendation (`public/media/irreplaceable-leah-roling-dr-njo.webp`, `#irreplaceable-leah-roling`), the Backstage Business Spotlight (`public/media/backstage-business-spotlight-michael-njo.webp`, `#backstage-business-spotlight-michael-njo`), the Diana Fat Board of Regents congratulations (`public/media/diana-fat-board-of-regents.webp`), The Practice Blueprint dinner recap (`public/media/poe-roseville-aug-2026.webp`), Another perfect match photos (`public/media/bill-mikki-porch.webp`, `bill-mikki-trio.webp`), Beyond the Chair flyer (`public/media/promotional-flyer-dental-strategies.webp`), and dinner photos (`public/media/panel-of-experts-dinner-group.webp`, `IMG_4923.webp`, `panel-of-experts-dinner-table.webp`)
  - loads reviewed `qaCaptions` from `/api/photo-captions` for mosaic and lightbox; do not use inventory `caption` fields
- `src/data/events.ts`
  - Keep editorial records intact. Order upcoming cards by next occurrence and event schema by individual date.
  - Home/profile routes refresh event state hourly and completed events are excluded from current Event schema
  - Current programs that PTI hosts (including Beyond the Chair) set `registrationUrl` so home, news, and community posts hand off to PTI instead of a generic contact CTA
  - The October 2, 2026 Sacramento date stays on Mastering Your Dental Transition (no duplicate date, no news post); speakers and date-gated early-bird pricing stay on that date, with no public flyer. MYDT locations are city/state only, program prose must not name venues/host firms, and occurrence guest labels are prohibited
  - 2027 Mastering Your Dental Transition dates include San Francisco on July 30, 2027 and Sacramento on October 15, 2027; city/state only, calendar only, no news posts. Exception: Dr. Njo's December 22, 2026 PTI 2027 Seminar Series post (/blog/pti-2027-seminar-series) names these dates at his request and is linked from the seminar card in Upcoming events. The December 30, 2026 last-chance $150 social post is archived on that same page; the $150 offer ended December 31, 2026 and must not be presented as live.
  - Beyond the Chair is a workshop and retains The Phillips Group venue/address; seminars and workshops both emit EducationEvent. Dinners and the Leadership Retreat are outside the MYDT city-only rule
  - Every Event Place has a city-only PostalAddress parsed from the final city/state pair, never a street/suite; invalid locations throw rather than omitting the address
  - Every Event organizer that is emitted must include `name` and `url`. PTI-hosted programs use `https://practicetransitionsinstitute.com/`; named conference/webinar hosts supply their canonical URL on `conferenceHost` / `onlineHost`. Unconfirmed dinners omit organizer.
- `src/lib/profile-tabs.ts`
  - Keeps profile tabs, `?tab=news`, news hashes, browser history, and campaign parameters synchronized
- `src/components/book-launch-feature.tsx`
  - Reusable featured-book UI for the home page, resources hub, and book-launch detail pages
- `src/components/network-resource-feature.tsx`
  - Server-rendered network recommendation card and full recommendation layout, with clear book authorship and accessible external-link labeling
- `src/components/pages/resources.tsx`
  - Resources hub, including featured article links
- `src/components/pages/resource-article-detail.tsx`
  - Reusable long-form article layout for resource posts
- `src/app/resources/[slug]/page.tsx`
  - Static resource article route generation
- `src/components/pages/contact.tsx`
  - Contact Formspree integration
  - Captures phone, practice city/location, practice website, service interest, and message
- `src/components/pages/phillips-event.tsx`
  - Phillips event Formspree integration
- `src/lib/lead-form-validation.ts`
  - Shared trimming, maximum lengths, HTTP(S) URL normalization, privacy acknowledgment, honeypot, and repeat-submit safeguards
- `scripts/*`
  - parity and SEO validation scripts
  - `check-events.ts` (`npm run check:events`, included in `check:parity`) is the fast event/news-polish source check, including the normalized MYDT city-only guard over program `title`, `description`, `locationLabel`, fallback `nextDateLabel`/`timeLabel`, and occurrence `location`, `guestLabel`, `headline`, `flyerImageAlt`, `dateLabel`, `timeLabel`, and `pricing.earlyBirdDeadlineLabel`. Speaker names/titles and program/occurrence highlights are excluded because people/alumni mentions are not venues. Leading Saint abbreviations and trailing Connecticut codes in city/state text pass without exempting street or firm matches. The news-polish and seminar mutant sandbox runs via `npm run check:events-mutants`, is included in `check:parity` (about 77 seconds locally), and is also available via `NEWS_POLISH_MUTANTS=1` or the manual `workflow_dispatch` job. It mutates sandbox copies, including `events.ts`, and verifies the repo originals stay unchanged. Sandboxes write `owner.pid` atomically; sweep removes dead owners immediately and treats empty/garbled/EPERM owners as live unless older than 30 minutes. Interrupt cleanup is best-effort; leftovers are swept on the next start. `NEWS_POLISH_MUTANT_PROOF` is unused.
  - `check-irreplaceable-ax.ts` (`npm run check:irreplaceable-ax`, after `build` in `check:parity`) waits for `document.readyState === "complete"` via `Runtime.evaluate`, then asks Chrome for the IrReplaceable `h1` accessible name and asserts every News card date is a visible 13px `<p>` at 1280, 768 and 390px, including opacity, color, scale and nested elements. `ubuntu-latest` ships Google Chrome. The Chrome user-data dir is removed after the run.
  - `check-media.ts` rejects EXIF-rotated editorial imports unless their displayed dimensions are declared explicitly, blocks unmanaged `object-cover`, checks that galleries and slides cannot re-crop during interaction, fails if inventory captions or name bars are reintroduced, and requires the QA overlay plus store `applyLiveCaptionEdit` / `replaceMemory`. IrReplaceable OG JPEG is regenerated by `scripts/generate-irreplaceable-og.ts` (`npm run generate:irreplaceable-og`)
  - `check-photo-captions.ts` (`npm run check:photo-captions`, included in `check:parity`) proves a caption edit survives save, a fresh load, a second edit, and unpublish without losing other saved captions
  - `check-api-security.ts` (`npm run check:api-security`, included in `check:parity`) runs `next start` and proves caption `PATCH` rejects missing/wrong tokens, fails closed without `CAPTION_ADMIN_TOKEN`, and that only the real Search Console file verifies (no wildcard `google*.html` route); `scripts/lib/next-server.ts` is the shared `next start` harness
  - `check-preview-site.ts` (`npm run check:preview-site`, included in `check:parity`) locks `NEXT_PUBLIC_SITE_ENV=dev` noindex, production canonicals, analytics/form skips, and the preview banner
- `docs/implementation-map.md`
  - rendering model, route wiring, content sources, form payloads, and change playbooks
- `docs/deployment-runbook.md`
  - deploy and smoke-test workflow
- `docs/forms-and-backends.md`
  - form backend source of truth
- `docs/analytics-and-observability.md`
  - analytics integration and validation guide

## Before Changing Anything Important

Check these hotspots first when your work touches:

- Routing or domains:
  - `next.config.ts`
  - `src/config/routes.ts`
  - `src/config/site.ts`
  - `src/data/resource-articles.ts`
- SEO:
  - `src/seo/metadata.ts`
  - `src/seo/route-structured-data.ts`
  - `src/app/robots.ts`
  - `src/app/sitemap.ts`
- Analytics:
  - `src/app/layout.tsx`
  - `src/components/analytics-consent.tsx`
  - `src/lib/analytics-events.ts`
  - `src/config/site.ts`
  - `docs/analytics-and-observability.md`
- Forms:
  - `src/components/pages/contact.tsx`
  - `src/components/pages/phillips-event.tsx`
  - `src/lib/preview-leads.ts`
  - `docs/forms-and-backends.md`
- Preview site:
  - `src/config/site.ts` (`isPreviewSite`, canonical lock)
  - `src/lib/preview-leads.ts`
  - `src/components/preview-site-banner.tsx`
  - `src/app/layout.tsx`
  - `next.config.ts`
- Photo captions:
  - `src/lib/photo-caption-store.ts`
  - `src/lib/photo-captions.ts`
  - `src/app/api/photo-captions/route.ts`
  - `docs/photo-caption-qa.md`

## Safe Working Pattern for Codex

1. Confirm Node `24.x`.
2. Read `docs/implementation-map.md` before touching routing, content, forms, or SEO behavior.
3. Read the relevant specialized docs before touching SEO, routing, analytics, or forms.
4. Prefer small, centralized changes over duplicating logic in individual routes.
5. If changing analytics, keep the root-layout single-mount pattern.
6. If changing canonical or route behavior, run the full parity suite before finishing.

## Verification Matrix

- Small UI/content-only change:
  - `npm run typecheck`
  - `npm run lint`
- Routing, SEO, metadata, forms, analytics, or config change:
  - `npm run check:parity`
- Preview-site env gate change:
  - `npm run check:preview-site`, then `npm run check:parity`
- Deployment-sensitive change:
  - use the preview workflow in `docs/deployment-runbook.md`
- Seasonal layer change:
  - `npm run check:seasonal`, then check `?season=christmas` and `?season=off` at 375/768/1440

## Seasonal layer

A small, date-gated decoration layer on top of the navy-and-gold brand (currently Christmas 2026: Nov 27 - Dec 31 2026, `America/Los_Angeles`). It is never a re-theme: no copy, titles, metadata, schema, URLs or offers change. `dental-strategies.com` redirects to `michaelnjodds.com`, so one layer covers both domains.

- Files:
  - `src/lib/seasonal.ts` - season config (`christmas2026`, `activeSeason`), the date gate, and `buildSeasonScript` (no imports, so the check script loads it directly)
  - `src/components/seasonal/seasonal-chrome.tsx` - head script, footer greeting and garland, 404 ornament (no client JS)
  - `src/components/seasonal/seasonal-home.tsx` + `season-client.tsx` - homepage pieces: the navy foil greeting chip with the pause control and (below 1024px) the compact star chart; the hero's gilt frame with its light sweep, warm light pool, wide gold star chart of the December sky (Orion, Sirius, Aldebaran, the Pleiades) and lit medallion; the headshot laurel; stats ornaments; closing-band lights and once-per-session gold flurry
  - the "Seasonal layer" block at the end of `src/app/globals.css`, and art in `public/seasonal/christmas-2026/`
- Gate: an inline `<head>` script (`<SeasonScript />` in `src/app/layout.tsx`) sets `<html data-njo-season="christmas">` before first paint, reading the visitor's clock as Pacific calendar days. It fails closed on any error. It also sets `data-njo-season-calm` for reduced motion or Save-Data (finished art, no motion) and swaps the favicon to the seasonal icon.
- Preview / QA: `?season=christmas` forces it on for the tab, `?season=off` turns it off in this browser (localStorage `njo-season`), `?season=auto` resets to the calendar. Add `&phase=eve|newyear` and `&daypart=dusk|night` to review the time arc (ignored when the season is off).
- Time arc: the head script also sets `data-njo-phase` (`advent` to Dec 23, `eve` Dec 24-25, `newyear` Dec 26-31) and `data-njo-daypart` (`dusk` within 30 minutes of the Bay Area sunset in `christmas2026.sunsets`, `night` until 06:45, else `day`), re-checked every 10 minutes. Dusk and night raise `--njo-lit` (glows, light pools, star halos). Eve lights Sirius as the Christmas star with a once-per-session ignite and meteor; New Year swaps the greeting chip and footer to "Happy New Year", adds champagne glints and a once-per-session foil confetti. Greeting copy only: never hours, offers or claims.
- Consent: on a first visit with the analytics banner undecided, the head script sets `data-njo-reveal-hold`, which keeps the hero medallion's reveal waiting until the visitor chooses (`dental-strategies:analytics-consent-change`) or 8 seconds pass. The banner itself is never changed.
- Looping ambience (star twinkle, gold dust, foil sheen, lights) runs only under `<html data-njo-ambient="on">`, which only the pause control (`AmbientToggle`, a real `aria-pressed` button beside the greeting) sets; the choice persists in localStorage `njo-season-ambient`. Calm visitors never see the control and get the finished, lit art with nothing moving. Tap reactions (stars flare, medallion turns, laurel glints) sit on decorative `aria-hidden` pieces that never overlap controls. Particle budget: 40 desktop, 20 phone (checked).
- Rules: every seasonal element is `aria-hidden` and `pointer-events: none` (except the pause button and the three tap targets), and hidden by `.njo-season-only` until the attribute is set (no layout shift). Nothing may cover text, CTAs or slideshow controls at 375/768/1440. Animate only transform, opacity and clip-path; one-off motion ends within 5s; loops only behind `data-njo-ambient`; below-the-fold motion starts on first sight (`SeasonPlay`, IntersectionObserver). `.njo-season-only` sets `display` outside Tailwind layers, so put breakpoint visibility on an inner element or in the seasonal CSS.
- Test: `npm run check:seasonal` (part of `check:parity`) covers the date boundaries, the head script in a fake browser (preview, opt-out, reset, calm flag, blocked storage, fail-closed), the phase and daypart boundaries (local midnight Dec 24, Dec 26, Jan 1; dusk edges), the consent hold, the motion, loop-gating and timing rules, the particle budget, and the art files.
- Retire: after Dec 31 the gate turns everything off by itself. To remove it, set `activeSeason` to `null` (ships no script) or delete the files above, the wiring in `layout.tsx`, `site-header.tsx`, `site-footer.tsx`, `pages/home.tsx` and `pages/not-found.tsx`, and the `check:seasonal` script. For a new season, add a theme object and art folder and update the dates in `scripts/check-seasonal.ts`.

## Analytics Notes

- Vercel Analytics:
  - package: `@vercel/analytics`
  - component: `Analytics` from `@vercel/analytics/react`
  - consent-gated by the manager mounted once in `src/app/layout.tsx`
  - no project env variable is required in this repo
- Google Analytics and Hotjar:
  - configured through `src/config/site.ts`
  - loaded by `src/components/analytics-consent.tsx`
  - guarded by explicit visitor consent and the canonical production hostname
- `generate_lead`:
  - contact Formspree success (`form_id=contact`) plus a `/contact/success` safety net
  - Calendly popup `event_scheduled` only (`form_id=calendly`); opening the widget does not count
  - dispatched through the same consent-gated analytics event path
  - never send names, emails, phones, or message bodies
- The public preview site (`NEXT_PUBLIC_SITE_ENV=dev`) must not load GA, Hotjar, Vercel Analytics, or `?analytics_test=1`

## Common Pitfalls

- Do not render inventory photo captions, name bars, or hero caption/eyebrow copy. Reviewed captions belong on the profile mosaic/lightbox only after a Photos-tab save (`qaCaptions`). Empty/whitespace save unpublishes. Load must replace memory from cache, not merge. `npm run check:media` and `npm run check:photo-captions` enforce this.
- Do not hardcode Calendly booking links. Import `BOOKING_URL` / `DSO_PRICING_BOOKING_URL` and use `BookingButton`; `check:contact-ctas` blocks hardcoded booking links and missing booking CTAs in the header, footer, and contact page.
- Do not add per-page analytics mounts. The `/contact/success` lead-tracker island is the only allowed exception, and it must keep using `form_id=contact` so it dedupes with the form submit.
- Do not move form submissions into API routes unless the migration is intentional and fully documented.
- Do not add redirect-only or thank-you pages to the sitemap.
- Do not add unauthenticated write endpoints. Caption `PATCH` must keep the `CAPTION_ADMIN_TOKEN` bearer check, and the token must stay server-only (never `NEXT_PUBLIC_*`, never in a dashboard `VITE_*` variable or bundle).
- Do not serve Search Console verification files from a wildcard rewrite or route; anyone could verify ownership. Add each real `google<token>.html` to `public/` (currently `public/google078b551f409128a8.html` plus the `verification.google` meta tag in `src/app/layout.tsx`).
- Do not change canonical host/protocol logic casually; multiple docs and checks depend on it.
- Do not set `NEXT_PUBLIC_SITE_ENV=dev` on the live Vercel project, and do not point `NEXT_PUBLIC_SITE_URL` at `dev.michaelnjodds.com`. Canonical URLs must stay on `https://michaelnjodds.com`.
- Do not switch package managers unless the repo is intentionally migrated end-to-end.
- Do not change testimonial author names casually without checking whether the generated slug changes.
- Testimonial freshness uses `publishedAt` or a verified `receivedAt`; never infer an exact Google publication date from a relative edited-date label. Google and Alignable source badges identify supplied public reviews.
- Do not add a new static public route without checking whether `src/config/routes.ts` should be updated too.

## If You Need To Update Docs

Update these together when behavior changes:

- `README.md` for top-level developer context
- `AGENTS.md` for future Codex sessions
- `docs/implementation-map.md` for implementation workflow and change playbooks
- `docs/photo-caption-qa.md` when caption catalog, persistence, or Photos-tab save behavior changes
- the specific runbook in `docs/`

October 14, 2027: Panel of Experts Dinner at Frank Fat's Restaurant, Sacramento. Only date and venue are confirmed; preserve the date-only schema and "Details to follow" status until more details are approved.

SEO/AEO release details and verification: [`docs/seo-aeo-release-2026-11-06.md`](docs/seo-aeo-release-2026-11-06.md).
