# Michael Njo Website (Next.js)

Next.js parity rebuild of the legacy Replit site (`enzo-prism/DrNjo`) for Vercel deployment.

This codebase preserves production route behavior, legacy redirects, SEO metadata/JSON-LD behavior, analytics integrations, and Formspree form handling from the original site.

For future Codex sessions, start with `AGENTS.md` for the repo guardrails and `docs/implementation-map.md` for the codebase wiring and change playbooks.

## Current Status

- Route and content parity implemented.
- SEO parity implemented (metadata, JSON-LD, `robots.txt`, `sitemap.xml`, `llms.txt`).
- Form backends preserved and validated (`contact`, `phillips-event`).
- Vercel deployment pipeline connected to GitHub.
- Lint-clean image optimization using `next/image` on key routes/components.
- Dependabot security updates enabled (plus weekly grouped minor/patch dependency automation).
- Runtime pinned to Node.js 24.x (`package.json` engines + `.nvmrc`) to match the Vercel project runtime and keep local/CI behavior aligned.
- Node 24 runtime alignment validated end-to-end across local verification, protected preview deploys, and the current production deployment.
- Dental Exit Blueprint launch coverage added across the home page, resources index, and a dedicated resource page, using the author-supplied cover and launch-specific metadata/schema.
- “From Dr. Njo’s Network” on `/resources#from-dr-njos-network` collects his personal recommendations, with a homepage entry point. The first is *The Unlocked Practice*, using his October 14, 2026 recommendation verbatim and crediting Monica Cappelli, Anthony Jurjevic, and Duane Tinker as the book’s authors. `networkResource` data powers its dedicated layout and separate `Book` schema; it is not a book launch or a rating.
- Editorial photos are inventoried in `src/data/media.ts`. Display dimensions account for EXIF rotation, mosaic tiles derive their frame from those dimensions and preserve the full image by default, and the home hero uses per-slide full-frame rendering. Inventory `caption` fields stay hidden until Dr. Njo saves a reviewed caption in the dashboard Photos tab (`GET/PATCH /api/photo-captions`). Saved captions render on the profile mosaic and lightbox via `qaCaptions`. Hero slides, community posts, resources, and the interview quote image stay caption-free. Do not render name bars or `PhotoNameOverlay`. Keep accurate `alt` text. `npm run check:media` fails if inventory captions return to those surfaces. The interview player is defined in `src/data/interview-video.ts`. Dr. Njo's personal Second Edition intro on `/books` is defined in `src/data/book-trailer.ts` (`public/videos/` 720p MP4, WebP poster, and English VTT captions). News-tab assets in `public/media/` include the Dental Lifestyles 40 Over 40 honor, the IrReplaceable recommendation, the Backstage Business Spotlight, the Diana Fat Board of Regents congratulations, The Practice Blueprint dinner recap, the Another perfect match photos, the Beyond the Chair flyer, and Panel of Experts dinner photos. The September 2026 set (`sharedUpdateImages`) adds the July 2026 San Francisco seminar, Dugoni Business Club photos, Backstage Retreat/Dallas photos, the FOUND book launch, the Dental Lifestyles Magazine feature, and the handbook second-edition Coming Soon graphic; the same photos and testimonials are published on practicetransitionsinstitute.com.
- Security response headers enabled globally via Next config (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). CSP allows official Calendly popup widget assets so Book-a-call can open in-page.
- Consent-gated Vercel Analytics, Google Analytics, and Hotjar enabled only on the canonical production host.
- Event/news surfaces sort programs by their next occurrence, refresh hourly, exclude completed events from current schema, and hand current registration intent to PTI. The October 2, 2026 Sacramento seminar stays on the existing Mastering Your Dental Transition calendar date, with speakers and date-gated early-bird pricing but no public flyer. The 2027 calendar also includes San Francisco on July 30, 2027 and Sacramento on October 15, 2027; those dates stay on the seminar schedule and are not news posts. The exception is `/blog/pti-2027-seminar-series`, which names the 2027 dates and archives the December 30, 2026 last-chance social post; the $150 end-of-year offer ended December 31, 2026 and must not be presented as live. Mastering Your Dental Transition locations use city and state only (for example "Sacramento, CA"), with no venue or host firm in program prose or occurrence guest labels, per Dr. Njo on Nov 2, 2026. Beyond the Chair is a workshop and retains its Phillips Group venue; its schema remains EducationEvent. Every Event Place has a city-only PostalAddress, even when its name includes a venue.
- Media parity checks prevent EXIF-rotated editorial photos from being silently classified with the wrong display orientation, block unmanaged cover crops, and keep hover/slide transitions from re-cropping faces.
- Contact and Phillips forms share privacy acknowledgment, normalized validation, honeypot, and repeat-submit safeguards while preserving direct Formspree delivery.
- `main` branch protection enabled with required CI check (`Parity Checks`) and required PR review.
- Production aliases live:
  - `https://michaelnjodds.com`
  - `https://www.michaelnjodds.com`
  - `https://njo-next-js.vercel.app`
- GitHub Actions CI enforces parity checks on pushes and pull requests to `main`.

## Stack

- Next.js App Router (TypeScript)
- React 18
- Tailwind CSS
- shadcn/Radix UI
- React Hook Form + Zod

## Implementation Notes

- Static-first App Router site. Most pages are server-rendered wrappers around page components.
- Data-driven detail routes are prerendered with `dynamicParams = false`.
- Long-form content lives in TypeScript data files, not a CMS.
- Testimonials preserve supplied wording and identify recorded Google/Alignable sources. Newest-review ordering uses verified publication dates or received dates; received dates are never emitted as publication-date schema.
- SEO, canonical URL logic, and JSON-LD are centralized rather than assembled route-by-route.
- The primary site-wide CTA is "Book a call" (Calendly), implemented once as `BookingButton` and sourced from the `BOOKING_URL` constant in `src/config/site.ts`. Contact (`/contact`) is the secondary action.
- A second Calendly link, `DSO_PRICING_BOOKING_URL`, powers a scoped `DsoPricingCallout` for DSO pricing discussions, surfaced on the home, contact, and profile pages.
- Future implementation workflow is documented in `docs/implementation-map.md`.

## Route Surface

- `/`
- `/michael-njo-dds`
- `/dr-michael-njo-interview`
- `/navigating-dental-insurance-podcast`
- `/testimonials`
- `/testimonials/[slug]` (generated from testimonial data; 56px circle left of the name on the index and 96px on the story page only when `CONFIRMED_TESTIMONIAL_PORTRAITS` has a real photo — quote-only otherwise, no letter avatars)
- `/resources`
- `/resources/[slug]` (generated from resource article data)
  - `/resources/dental-exit-blueprint` (featured book-launch resource)
  - `/resources/the-unlocked-practice` (network recommendation with Dr. Njo’s comments and book link)
  - `/resources/second-book` (expanded second edition of *Dental Practice Transitions Handbook*; foreword by Dr. Glenn Vo; published on Kindle November 17, 2026; reached #1 Best Seller in Dentistry on Amazon; edition facts live in `src/data/books.ts`)
- `/dentalflix`
- `/phillips-event`
- `/contact`
- `/contact/success`
- `/privacy`
- `/terms`
- custom 404

`/dentalflix`, `/phillips-event`, and testimonial detail routes remain directly accessible but are intentionally
`noindex,follow`; they are not included in the sitemap.

### Legacy Redirects

- `/about` -> `/michael-njo-dds`
- `/events` -> `/michael-njo-dds?tab=news`
- `/dr-michael-neal-interview` -> `/dr-michael-njo-interview`
- `/testimonials/dr-fat` -> `/testimonials/diana-fat-dds`
- `/testimonials/richard-and-kimberly-crum` -> `/testimonials/kimberly-crum`
- `/testimonials/team-member-2` -> `/testimonials/team-member`
- `www.michaelnjodds.com/*` -> `https://michaelnjodds.com/*`

Redirect config lives in `next.config.ts`.

## Forms

Two client-side forms submit to Formspree:

- Contact form: `https://formspree.io/f/manaywyw`
- Phillips event form: `https://formspree.io/f/mdalbpae`

The backend endpoint constants live in `src/config/form-backends.ts`, and `npm run check:forms` guards them as part of `npm run check:parity`.

The contact form now captures practice city/location, practice website, and service-interest selections in addition to direct contact details.

See `docs/forms-and-backends.md` for implementation and QA details.

## SEO and Analytics

- Route metadata generated through `src/seo/metadata.ts`
- Route JSON-LD generated through `src/seo/route-structured-data.ts`
- Book-launch resources can provide route-specific Open Graph imagery plus `Book` and `NewsArticle` JSON-LD.
- `robots.txt` via `src/app/robots.ts`
- `sitemap.xml` via `src/app/sitemap.ts`
- `llms.txt` served from `public/llms.txt`
- One analytics consent manager mounted in `src/app/layout.tsx`
- Google Analytics (opt-out, Google Consent Mode v2 with EEA/UK/CH opt-in) plus opt-in Vercel Analytics and Hotjar, all loaded by `src/components/analytics-consent.tsx`
- Non-sensitive conversion events centralized in `src/lib/analytics-events.ts`
- Consent-gated GA4 `generate_lead` on contact Formspree success (plus `/contact/success` safety net) and Calendly `event_scheduled`

## Environment Variables

| Variable                | Purpose                                 | Default                     |
| ----------------------- | --------------------------------------- | --------------------------- |
| `NEXT_PUBLIC_SITE_ENV`  | `dev` enables the public preview site; unset or `production` is live | unset (production) |
| `NEXT_PUBLIC_SITE_URL`  | Canonical base URL for metadata/sitemap | `https://michaelnjodds.com` |
| `PREFERRED_HOSTNAME`    | Canonical host enforcement logic        | `michaelnjodds.com`         |
| `CANONICAL_PROTOCOL`    | Canonical protocol enforcement logic    | `https`                     |
| `NEXT_PUBLIC_GA_ID`     | GA tracking ID                          | `G-6HWEE040EH`              |
| `NEXT_PUBLIC_HOTJAR_ID` | Hotjar site ID                          | `6575522`                   |
| `NEXT_PUBLIC_HOTJAR_SV` | Hotjar version                          | `6`                         |
| `CAPTION_ADMIN_TOKEN`   | Server-only bearer token for caption `PATCH` (32+ chars) | none; caption editing returns `503` until set |

## Local Development

Preferred local runtime workflow (if you use `fnm`):

```bash
fnm install
fnm use
node -v
```

Fallback workflow (if you use `nvm` instead):

```bash
nvm use
node -v
```

Expected result:

- `node -v` prints a `24.x` release.

Install dependencies:

```bash
npm install
```

Run dev server:

```bash
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Run production build locally:

```bash
npm run build
npm run start
```

## Verification and Quality Gates

Full parity gate:

```bash
npm run check:parity
```

This runs:

- Typecheck
- Lint
- Testimonial content guard
- Event freshness and profile-tab behavior checks
- Media framing, caption overlay wiring, and photo-caption save/reload assertions
- Form wiring and contact/booking CTA checks
- Preview-site env gates (`NEXT_PUBLIC_SITE_ENV=dev`)
- Next build
- Route metadata snapshots
- Structured data assertions
- Sitemap assertions
- HTTP SEO smoke assertions
- API security assertions (caption write auth, no wildcard Search Console verification)
- Robots assertions
- Redirect assertions

Node version:

```bash
fnm use
# or: nvm use
node -v
```

Expected result:

- `node -v` prints a `24.x` release before running the parity suite.

## Deployment

GitHub merges/pushes to `main` trigger Vercel production deploys for the connected project.

Manual preview deploy:

```bash
vercel deploy --yes
```

Protected preview smoke check from CLI:

```bash
vercel curl / --deployment <preview-url>
vercel curl /robots.txt --deployment <preview-url>
vercel curl /dr-michael-neal-interview --deployment <preview-url> -- --include
```

Use `vercel curl` when a preview deployment is behind Vercel Deployment Protection and plain `curl` returns `Authentication Required`.

Manual production deploy:

```bash
vercel deploy --prod --yes
```

See `docs/deployment-runbook.md` for full deployment/cutover workflow.

## Dev / client preview workflow

Work is merged to the `dev` branch, which auto-deploys to [https://dev.michaelnjodds.com](https://dev.michaelnjodds.com).

1. Merge the feature PR into `dev`. Vercel builds it and publishes it to the dev site.
2. Liz and Dr. Njo review it on the dev site. From now on, send them dev links (https://dev.michaelnjodds.com/...), not Vercel preview links.
3. Once approved, promote the work from `dev` to `main` (production) with a PR from `dev` to `main`.

The dev site is public: no login and no Vercel account needed. It is `noindex`, loads no analytics, sends no live forms or leads, and shows a "Preview site, not live" banner.

That host is a **separate Vercel project** whose production branch is `dev` and whose Production env includes `NEXT_PUBLIC_SITE_ENV=dev`. Do not set that variable on the live `michaelnjodds.com` project. Canonical, Open Graph, and `metadataBase` URLs stay on `https://michaelnjodds.com` even if `NEXT_PUBLIC_SITE_URL` is pointed at the preview host.

When `NEXT_PUBLIC_SITE_ENV=dev`:

- Every response sends `X-Robots-Tag: noindex, nofollow`, meta robots are `noindex,nofollow`, and `robots.txt` is `Disallow: /` with no sitemap line
- Google Analytics, Hotjar, Vercel Analytics, and the consent banner do not load
- Contact and Phillips forms validate as usual, then show success with “Preview site: this form isn't sent.” They do not POST to Formspree. Calendly booking clicks are intercepted. `assertOutboundLeadsAllowed()` refuses any future server-side send
- A fixed “Preview site, not live” pill links to the live site
- The preview Vercel project sets `VERCEL_PREVIEW_FEEDBACK_ENABLED=0` so the toolbar stays off. Do not rely on a response `x-vercel-skip-toolbar` header; Vercel only honors that on the incoming request.

When `NEXT_PUBLIC_SITE_ENV` is unset or `production`, behavior matches today’s live site.

To promote an approved preview to production, open a PR from `dev` to `main` (or merge the approved feature PR to `main`). The live Vercel project should keep deploying `main` only.

## Domain Verification Notes

Authoritative DNS currently uses:

- `@` A -> `76.76.21.21`
- `www` CNAME -> `397ac2fa17073cc9.vercel-dns-016.com`

If your current network still resolves an older apex IP after DNS changes, verify against public/authoritative resolvers before making additional DNS edits.

## Repo Governance

- Branch protection on `main` requires:
  - 1 approving PR review
  - passing `Parity Checks` status check
  - linear history
  - conversation resolution
- Force push and branch deletion are blocked on `main`.
- Auto-merge is enabled and merged branches are auto-deleted.

## Docs Index

- `AGENTS.md` - repo-specific operating guide for future Codex sessions
- `docs/implementation-map.md` - rendering model, route wiring, content sources, form payloads, and safe change playbooks
- `docs/photo-caption-qa.md` - catalog, Runtime Cache store, API, dashboard editor semantics, and save/reload tests
- `docs/analytics-and-observability.md` - Vercel Analytics, GA, and Hotjar wiring plus validation workflow
- `docs/deployment-runbook.md` - preview/prod deployment and domain cutover checklist
- `docs/forms-and-backends.md` - form backend wiring and validation details
- `docs/release-readiness.md` - initial release-readiness report plus post-rollout operational addendum
- `.github/workflows/ci.yml` - CI parity gate for PR/push
- `docs/source-reference/*` - source snapshots from the original site (`robots`, `sitemap`)

## October 23 backlog reconciliation

The Peninsula Dental Society merger message uses the actual TPDS photo and Dr. Njo's September 17 supplied copy at `/blog/peninsula-dental-society-merger` and the profile News tab. The October 23 article date is the publication/preparation date, not a merger date. No attendee names or merger date are inferred.

SEO/AEO release details and verification: [`docs/seo-aeo-release-2026-11-06.md`](docs/seo-aeo-release-2026-11-06.md).

## IndexNow

After a production deploy that changes content, run `npm run indexnow` (every sitemap URL) or `npm run indexnow -- /books /resources/second-book` (selected paths) to notify Bing and other IndexNow engines; Bing results also feed Copilot and ChatGPT search. The key file `public/cf81343d2483d591bcc4d1c4b4d9ce64.txt` must stay deployed, and the script refuses to submit until it is live.
