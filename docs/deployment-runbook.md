# Deployment Runbook

This runbook covers preview validation, production deployment, and domain cutover for `njo-next-js` on Vercel.

## 1. Prerequisites

- Vercel project linked (`vercel link` completed in repo).
- GitHub repository connected in Vercel (`enzo-prism/njo-next-js`).
- Local/CI runtime pinned to Node 24 (`.nvmrc`, `package.json#engines`) to match the Vercel project runtime.
- Vercel project runtime confirms `Node.js Version 24.x`:

```bash
vercel project inspect njo-next-js
```

- Required environment variables present in both `Preview` and `Production`:
  - `NEXT_PUBLIC_SITE_URL`
  - `PREFERRED_HOSTNAME`
  - `CANONICAL_PROTOCOL`
  - `NEXT_PUBLIC_GA_ID`
  - `NEXT_PUBLIC_HOTJAR_ID`
  - `NEXT_PUBLIC_HOTJAR_SV`
- Leave `NEXT_PUBLIC_SITE_ENV` unset on this production project. The client preview at
  `https://dev.michaelnjodds.com` is a separate Vercel project that deploys the `dev` branch
  with `NEXT_PUBLIC_SITE_ENV=dev` (and `VERCEL_PREVIEW_FEEDBACK_ENABLED=0`). See the
  README “Dev / client preview workflow” section.
- Vercel Analytics is code-based in this repo and does not require a dedicated repo env var.

Check envs:

```bash
vercel env ls
```

## 2. Pre-Deploy Verification (Local)

Confirm the local Node runtime before shipping:

```bash
fnm use
# or: nvm use
node -v
```

Expected result:

- `node -v` prints a `24.x` release.

Run full parity suite before shipping:

```bash
npm run check:parity
```

Expected result:

- All checks pass.
- Lint is clean (no warnings/errors).

## 3. Preview Deployment

Create a preview deployment:

```bash
vercel deploy --yes
```

If the preview is protected by Vercel Deployment Protection, use authenticated CLI requests for smoke tests instead of plain `curl`:

```bash
vercel curl / --deployment <preview-url>
vercel curl /robots.txt --deployment <preview-url>
vercel curl /sitemap.xml --deployment <preview-url>
vercel curl /dr-michael-neal-interview --deployment <preview-url> -- --include
```

Validate on preview URL:

- Main routes return expected content.
- Photos on `/` hero, `/resources`, `/dr-michael-njo-interview`, and `/blog/another-perfect-match` have no inventory caption or name-bar text under the image. Profile mosaics/lightbox on `/michael-njo-dds` may show a caption only after a Photos-tab save.
- `GET /api/photo-captions` returns the website catalog. `PATCH` without `Authorization: Bearer $CAPTION_ADMIN_TOKEN` returns `401` (or `503` if the env var is missing). A reversible authorized `PATCH` then a fresh `GET` (and dashboard `/photos` hard reload) keeps the edited caption. Restore or unpublish the test id so a test caption does not stay live. See `docs/photo-caption-qa.md`.
- Unknown route returns custom 404.
- Legacy redirects resolve correctly.
- `robots.txt`, `sitemap.xml`, and `llms.txt` are accessible.
- Contact + event forms submit and show expected success/error states.
- Canonical tags and JSON-LD are present.
- If analytics changed, validate browser-side instrumentation using `docs/analytics-and-observability.md`.

Preview hosts intentionally do not load analytics providers. A successful preview check therefore confirms that
Google Analytics, Hotjar, and Vercel Analytics remain absent even if a saved production consent value exists.

### Network resource release checks

Use these checks on the preview deployment and repeat the read-only checks on the canonical production domain after release:

- Follow the homepage “Explore the resources” link to `/resources#from-dr-njos-network`, then open *The Unlocked Practice* at `/resources/the-unlocked-practice`.
- Confirm the hub excerpt links to the full recommendation. On the detail page, both paragraphs must match Dr. Njo’s October 14, 2026 recommendation in `src/data/resource-articles.ts` and remain attributed to him.
- Confirm Monica Cappelli, Anthony Jurjevic, and Duane Tinker are the book authors and the Amazon destination is `https://www.amazon.com/dp/B0HMM29ZMX`.
- Check desktop and narrow mobile layouts for readable text, usable links, and horizontal overflow.
- Confirm HTTP 200, the canonical detail URL, sitemap inclusion, and the `llms.txt` resource links. The recommendation is a `BlogPosting` by Michael; its separate `Book` node credits the three book authors. Do not invent a cover, book release date, publisher, or rating.
- Match the production deployment’s Git commit to the released `main` commit and confirm `michaelnjodds.com` resolves to that ready deployment. A successful build or merged commit alone does not establish that the feature is live.

Verify that Home and News list programs by next date, with individual schema dates in order. On News check the August 13, 2026 El Segundo sellout and the completed August 27 Roseville dinner. Neither past dinner should offer registration.

## 4. Production Deployment

### November 18, 2026 bestseller news release

The Second Edition bestseller post is dated `2026-11-18` and must be merged on
Wednesday, November 18, 2026 (America/Los_Angeles), never before. Leave its PR
unmerged until then. Community posts have no publish-date gate: `publishedAt`
controls the displayed and structured-data date, and merging to `main` publishes
the article, News card, and sitemap entry immediately. Preview deployments may
show the post for review before that date.

After release, verify
`/blog/dental-practice-transitions-handbook-second-edition-bestseller` and the
profile News card, including the red ellipse around the screenshot’s **#1 Best
Seller** badge, the **in Dentistry** context, and the supplied Amazon link.

Production can be triggered either:

1. By pushing `main` (recommended), or
2. Manually:

```bash
vercel deploy --prod --yes
```

Verify deployment state:

```bash
vercel ls njo-next-js
vercel inspect <deployment-url>
```

Confirm aliases point to the new production deployment:

```bash
vercel inspect https://michaelnjodds.com
```

Expected note when the runtime changes:

- Vercel may skip the previous build cache after a Node major-version change. This is expected on the first deploy after the runtime bump.

## 5. Domain Cutover Checklist

If custom domain cutover has not been completed yet:

1. Add domains in Vercel project:
   - `michaelnjodds.com`
   - `www.michaelnjodds.com`
2. Configure DNS records to Vercel targets.
3. Confirm certificate issuance and HTTPS availability.
4. Confirm redirect behavior:
   - `www` -> apex (`michaelnjodds.com`)
   - `http` -> `https`
5. Run post-cutover smoke tests on canonical domain:
   - Route rendering
   - Home hero, resources, community posts, and the interview quote image have no caption or name-bar text under the image
   - Profile gallery captions appear only when saved through `/api/photo-captions`
   - Dashboard `/photos` save then hard reload still shows the same caption; do not leave the test wording live
   - Redirects
   - Forms
   - SEO endpoints
   - Analytics consent behavior: GA loads unless declined with regional storage defaults; Hotjar/Vercel load only after allow
   - Footer privacy-preference reset

### Current DNS Baseline (Squarespace + Vercel)

Current authoritative records:

- `www` CNAME -> `397ac2fa17073cc9.vercel-dns-016.com`
- `@` A -> `76.76.21.21`

Important:

- TTL is `4 hrs` on current Squarespace records, so resolver propagation can lag.
- Keep one canonical host policy only (`www -> apex`) to avoid redirect loops.
- If apex appears to serve a stale origin from your current network, compare local resolver output against public authoritative resolvers before changing DNS:

```bash
# Local resolver
dscacheutil -q host -a name michaelnjodds.com

# Public recursive resolvers
dig +short A michaelnjodds.com @8.8.8.8
dig +short A michaelnjodds.com @1.1.1.1

# Authoritative nameserver
dig +short A michaelnjodds.com @ns-cloud-e1.googledomains.com
```

If local and authoritative answers differ, wait for propagation or flush local DNS cache.

## 6. Operational Commands

Useful commands for ongoing operations:

```bash
# Local verification
npm run check:parity

# Verify local runtime
fnm use
# or: nvm use
node -v

# Preview deploy
vercel deploy --yes

# Protected preview smoke checks
vercel curl / --deployment <preview-url>
vercel curl /robots.txt --deployment <preview-url>

# Production deploy
vercel deploy --prod --yes

# Recent deploy list
vercel ls njo-next-js

# Inspect one deploy deeply
vercel inspect <deployment-url>

# Inspect current project runtime
vercel project inspect njo-next-js

# Verify authoritative DNS and compare with local resolver
dig +short A michaelnjodds.com @8.8.8.8
dscacheutil -q host -a name michaelnjodds.com
```

## 7. Analytics Verification Notes

- Vercel Analytics will not show useful data until the deployed site receives real visits.
- After shipping analytics changes:
  - visit the deployed canonical site in a normal browser
  - confirm GA regional consent defaults precede configuration, Hotjar/Vercel stay absent before acceptance, and declining disables providers
  - decline and confirm they remain absent
  - reset privacy choices in the footer, allow analytics, then navigate across a few pages
  - wait 30 to 60 seconds before judging dashboard freshness
- If no data appears, check ad/content blockers before assuming the integration is broken.
- See `docs/analytics-and-observability.md` for the full validation flow.
