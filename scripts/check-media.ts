import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const IRREPLACEABLE_COVER_SHA256 =
  "e30503f800b0b8786b69aa134069e10f60048f48362efb1d336f39640e0fb0de";
const IRREPLACEABLE_OG_SHA256 =
  "3986971a16ea4d5eee92459a17be5db5cdb844f0f7ea6b33a2ea8206638ba96f";
const IRREPLACEABLE_OG_ALT = "Dr. Njo holding a copy of IrReplaceable by Leah Roling.";

function sha256Hex(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

const mediaDirectory = path.join(process.cwd(), "src/assets/media");
const publicDirectory = path.join(process.cwd(), "public");
const sourceDirectory = path.join(process.cwd(), "src");
const mediaSourcePath = path.join(process.cwd(), "src/data/media.ts");
const mosaicSourcePath = path.join(
  process.cwd(),
  "src/components/media/editorial-mosaic.tsx",
);
const heroSourcePath = path.join(
  process.cwd(),
  "src/components/media/hero-slideshow.tsx",
);

async function filesWithin(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? filesWithin(entryPath) : [entryPath];
    }),
  );
  return nested.flat();
}

async function main() {
  const mediaSource = await readFile(mediaSourcePath, "utf8");
  const mosaicSource = await readFile(mosaicSourcePath, "utf8");
  const heroSource = await readFile(heroSourcePath, "utf8");
  const localImports = new Map<string, string>();

  for (const match of mediaSource.matchAll(
    /import\s+(\w+)\s+from\s+"@\/assets\/media\/([^"\n]+)";/g,
  )) {
    localImports.set(match[2], match[1]);
  }

  const errors: string[] = [];
  const files = await readdir(mediaDirectory);

  for (const fileName of files) {
    const importName = localImports.get(fileName);
    if (!importName) continue;

    const metadata = await sharp(
      path.join(mediaDirectory, fileName),
    ).metadata();
    const orientation = metadata.orientation ?? 1;
    if (orientation === 1) continue;

    const width = metadata.width;
    const height = metadata.height;
    if (!width || !height) {
      errors.push(`${fileName}: Sharp could not read image dimensions.`);
      continue;
    }

    const swapsAxes = orientation >= 5 && orientation <= 8;
    const displayWidth = swapsAxes ? height : width;
    const displayHeight = swapsAxes ? width : height;
    const sourceMarker = `src: ${importName},`;
    const sourceIndex = mediaSource.indexOf(sourceMarker);

    if (sourceIndex === -1) {
      errors.push(
        `${fileName}: imported asset is not registered with createLocalAsset.`,
      );
      continue;
    }

    const blockStart = mediaSource.lastIndexOf(
      "createLocalAsset({",
      sourceIndex,
    );
    const blockEnd = mediaSource.indexOf("}),", sourceIndex);
    const assetBlock =
      blockStart >= 0 && blockEnd >= 0
        ? mediaSource.slice(blockStart, blockEnd)
        : "";

    if (
      !assetBlock.includes(`displayWidth: ${displayWidth},`) ||
      !assetBlock.includes(`displayHeight: ${displayHeight},`)
    ) {
      errors.push(
        `${fileName}: EXIF orientation ${orientation} displays at ${displayWidth}x${displayHeight}; ` +
          "declare matching displayWidth/displayHeight in src/data/media.ts.",
      );
    }

    const expectedVariant =
      displayWidth < displayHeight ? "portrait" : "landscape";
    if (!assetBlock.includes(`layoutVariant: "${expectedVariant}"`)) {
      errors.push(
        `${fileName}: displayed orientation requires layoutVariant: "${expectedVariant}".`,
      );
    }
  }

  if (!mosaicSource.includes("aspectRatio: `${asset.width} / ${asset.height}`")) {
    errors.push(
      "Editorial mosaics must derive their frame ratio from each asset's display dimensions.",
    );
  }

  if (
    mosaicSource.includes("group-hover:scale") ||
    mosaicSource.includes("group-focus-visible:scale")
  ) {
    errors.push(
      "Editorial mosaics must not re-crop images with hover or focus zooms.",
    );
  }

  if (!/slide\.objectFit === "cover"[\s\S]*\? "object-cover"[\s\S]*: "object-contain"/.test(heroSource)) {
    errors.push(
      "Hero slides must default to full-frame rendering unless cover is explicit.",
    );
  }
  if (
    heroSource.includes("scale-[1.06]") ||
    heroSource.includes("transition-transform")
  ) {
    errors.push("Hero slides must not re-crop images during transitions.");
  }

  const sourceFiles = (await filesWithin(sourceDirectory)).filter((fileName) =>
    /\.(ts|tsx)$/.test(fileName),
  );
  const allowedCoverFiles = new Set([
    path.join(sourceDirectory, "components/media/editorial-mosaic.tsx"),
    path.join(sourceDirectory, "components/media/hero-slideshow.tsx"),
    path.join(sourceDirectory, "components/pages/home.tsx"),
    path.join(sourceDirectory, "components/testimonials/testimonial-portrait.tsx"),
  ]);

  for (const sourceFile of sourceFiles) {
    const sourceText = await readFile(sourceFile, "utf8");
    if (
      sourceText.includes("object-cover") &&
      !allowedCoverFiles.has(sourceFile)
    ) {
      errors.push(
        `${path.relative(process.cwd(), sourceFile)}: unmanaged object-cover usage.`,
      );
    }
  }

  const homeSource = await readFile(
    path.join(sourceDirectory, "components/pages/home.tsx"),
    "utf8",
  );
  if (!homeSource.includes('className="object-cover object-top"')) {
    errors.push(
      "The circular Dr. Njo headshot requires its reviewed top focal position.",
    );
  }

  const publicRasterFiles = (await filesWithin(publicDirectory)).filter(
    (fileName) => /\.(jpe?g|png|webp)$/i.test(fileName),
  );
  for (const publicFile of publicRasterFiles) {
    const metadata = await sharp(publicFile).metadata();
    if ((metadata.orientation ?? 1) !== 1) {
      errors.push(
        `${path.relative(process.cwd(), publicFile)}: normalize EXIF orientation before using a public image.`,
      );
    }
  }

  const honoreeWebp = path.join(
    publicDirectory,
    "media",
    "dental-lifestyles-40-over-40-honoree-2026.webp",
  );
  const honoreeMetadata = await sharp(honoreeWebp).metadata();
  if (honoreeMetadata.width !== 1247 || honoreeMetadata.height !== 1261) {
    errors.push(
      "public/media/dental-lifestyles-40-over-40-honoree-2026.webp must stay Dr. Njo's unaltered 1247x1261 honoree graphic.",
    );
  }

  const honoreeOgJpg = path.join(publicDirectory, "media", "dental-lifestyles-40-over-40-og.jpg");
  const honoreeOgMetadata = await sharp(honoreeOgJpg).metadata();
  if (honoreeOgMetadata.width !== 1200 || honoreeOgMetadata.height !== 630) {
    errors.push(
      "public/media/dental-lifestyles-40-over-40-og.jpg must be a 1200x630 link-preview JPEG.",
    );
  }
  const honoreeOgBytes = (await stat(honoreeOgJpg)).size;
  if (honoreeOgBytes < 150_000 || honoreeOgBytes > 250_000) {
    errors.push(
      `public/media/dental-lifestyles-40-over-40-og.jpg must stay about 150-250 KB (got ${honoreeOgBytes}).`,
    );
  }

  const irreplaceableCover = path.join(
    publicDirectory,
    "media",
    "irreplaceable-leah-roling-dr-njo.webp",
  );
  const irreplaceableCoverMetadata = await sharp(irreplaceableCover).metadata();
  if (irreplaceableCoverMetadata.width !== 1122 || irreplaceableCoverMetadata.height !== 1402) {
    errors.push(
      "public/media/irreplaceable-leah-roling-dr-njo.webp must stay the pinned original 1122x1402 on-page cover.",
    );
  }
  const irreplaceableCoverBytes = await readFile(irreplaceableCover);
  if (sha256Hex(irreplaceableCoverBytes) !== IRREPLACEABLE_COVER_SHA256) {
    errors.push(
      "public/media/irreplaceable-leah-roling-dr-njo.webp bytes must stay the pinned original on-page cover.",
    );
  }

  const irreplaceableOgJpg = path.join(publicDirectory, "media", "irreplaceable-leah-roling-og.jpg");
  const irreplaceableOgMetadata = await sharp(irreplaceableOgJpg).metadata();
  if (irreplaceableOgMetadata.width !== 1200 || irreplaceableOgMetadata.height !== 630) {
    errors.push(
      "public/media/irreplaceable-leah-roling-og.jpg must be a 1200x630 link-preview JPEG.",
    );
  }
  const irreplaceableOgBytes = (await stat(irreplaceableOgJpg)).size;
  if (irreplaceableOgBytes < 30_000 || irreplaceableOgBytes > 300_000) {
    errors.push(
      `public/media/irreplaceable-leah-roling-og.jpg must stay about 30-300 KB (got ${irreplaceableOgBytes}).`,
    );
  }
  const irreplaceableOgFile = await readFile(irreplaceableOgJpg);
  if (sha256Hex(irreplaceableOgFile) !== IRREPLACEABLE_OG_SHA256) {
    errors.push(
      "public/media/irreplaceable-leah-roling-og.jpg bytes must stay the pinned 1200x630 link-preview JPEG.",
    );
  }

  const communityPostsSource = await readFile(
    path.join(sourceDirectory, "data/community-posts.ts"),
    "utf8",
  );
  const irreplaceableSocialImage = communityPostsSource.match(
    /slug: "irreplaceable-leah-roling",[\s\S]*?socialImage:\s*\{([\s\S]*?)\n    \},/,
  )?.[1];
  if (
    !irreplaceableSocialImage?.includes('src: "/media/irreplaceable-leah-roling-og.jpg"') ||
    !irreplaceableSocialImage.includes(`alt: "${IRREPLACEABLE_OG_ALT}"`)
  ) {
    errors.push(
      "IrReplaceable socialImage alt must stay Dr. Njo holding a copy of IrReplaceable by Leah Roling.",
    );
  }

  if (
    mosaicSource.includes("asset.caption") ||
    mosaicSource.includes("PhotoNameOverlay") ||
    mosaicSource.includes("asset.names")
  ) {
    errors.push(
      "Editorial mosaics must not render inventory captions or name bars.",
    );
  }
  if (!mosaicSource.includes("qaCaptions")) {
    errors.push(
      "Editorial mosaics must accept QA captions from /api/photo-captions.",
    );
  }

  if (
    heroSource.includes("{active.caption}") ||
    heroSource.includes("{active.eyebrow}")
  ) {
    errors.push(
      "Hero slideshow must not show caption or eyebrow text on slides.",
    );
  }

  const communitySource = await readFile(
    path.join(sourceDirectory, "components/pages/community-post-detail.tsx"),
    "utf8",
  );
  const resourcesSource = await readFile(
    path.join(sourceDirectory, "components/pages/resources.tsx"),
    "utf8",
  );
  const articleSource = await readFile(
    path.join(sourceDirectory, "components/pages/resource-article-detail.tsx"),
    "utf8",
  );
  const profileSource = await readFile(
    path.join(sourceDirectory, "components/pages/michael-njo-dds.tsx"),
    "utf8",
  );
  const interviewSource = await readFile(
    path.join(sourceDirectory, "components/pages/dr-michael-njo-interview.tsx"),
    "utf8",
  );
  const captionApiSource = await readFile(
    path.join(sourceDirectory, "app/api/photo-captions/route.ts"),
    "utf8",
  );
  const captionStoreSource = await readFile(
    path.join(sourceDirectory, "lib/photo-caption-store.ts"),
    "utf8",
  );
  if (!captionApiSource.includes("saveLiveCaption") || !captionApiSource.includes("listWebsitePhotos")) {
    errors.push("Photo caption QA API must list and save reviewed captions.");
  }
  if (
    !captionStoreSource.includes("applyLiveCaptionEdit") ||
    !captionStoreSource.includes("replaceMemory")
  ) {
    errors.push(
      "Photo caption store must persist edits across a fresh load, not merge stale in-memory captions.",
    );
  }
  if (communitySource.includes("figcaption") || communitySource.includes(".caption}")) {
    errors.push("Community posts must not show image captions.");
  }
  if (resourcesSource.includes("figcaption") || resourcesSource.includes("resourceBookInsetImage.caption")) {
    errors.push("Resources page must not show a caption under the book image.");
  }
  if (articleSource.includes("figcaption") || articleSource.includes("heroImage.caption")) {
    errors.push("Resource articles must not show a caption under the hero image.");
  }
  if (
    profileSource.includes("selectedImage.caption") ||
    profileSource.includes("gprResidencyPresentationImage.caption") ||
    profileSource.includes("captionMode")
  ) {
    errors.push(
      "Profile gallery must not render inventory captions or name bars. Use qaCaptions from /api/photo-captions.",
    );
  }
  if (!profileSource.includes("qaCaptions")) {
    errors.push(
      "Profile gallery must load reviewed captions from /api/photo-captions.",
    );
  }
  if (interviewSource.includes("interviewQuoteImage.caption")) {
    errors.push("Interview page must not show the quote-image caption.");
  }

  const booksSource = await readFile(
    path.join(sourceDirectory, "components/pages/books.tsx"),
    "utf8",
  );
  const bookTrailerSource = await readFile(
    path.join(sourceDirectory, "data/book-trailer.ts"),
    "utf8",
  );
  const secondEditionVideoFiles = [
    "videos/njo-handbook-second-edition-720p.mp4",
    "videos/njo-handbook-second-edition-poster.webp",
    "videos/njo-handbook-second-edition-poster.jpg",
    "videos/njo-handbook-second-edition.vtt",
    "videos/second-edition-book-trailer.mp4",
    "videos/second-edition-book-trailer-poster.webp",
  ];
  for (const relativePath of secondEditionVideoFiles) {
    try {
      await stat(path.join(publicDirectory, relativePath));
    } catch {
      errors.push(`Missing Second Edition video asset: public/${relativePath}`);
    }
  }
  const captions = await readFile(path.join(publicDirectory, "videos/njo-handbook-second-edition.vtt"), "utf8");
  if (!captions.includes("or selling one you've spent a lifetime of")) {
    errors.push("Check the handbook caption against the narration at 1:34.");
  }
  if (!booksSource.includes('id="book-trailer"') || !booksSource.includes("scroll-mt-28")) {
    errors.push(
      "The books hub must keep the #book-trailer anchor with scroll-mt-28 so it clears the sticky header.",
    );
  }
  if (
    !booksSource.includes("<video") ||
    !booksSource.includes('kind="captions"') ||
    !booksSource.includes('srcLang="en"') ||
    !bookTrailerSource.includes("njo-handbook-second-edition-720p.mp4") ||
    !bookTrailerSource.includes("njo-handbook-second-edition-poster.webp?v=2") ||
    !bookTrailerSource.includes("njo-handbook-second-edition.vtt")
  ) {
    errors.push(
      "The books hub must play the self-hosted 720p MP4 with the ?v=2 WebP poster and English VTT captions.",
    );
  }
  if (
    booksSource.includes("loom.com") ||
    bookTrailerSource.includes("loom.com") ||
    booksSource.includes("<iframe")
  ) {
    errors.push("The books hub must use a native self-hosted <video>, not a Loom iframe.");
  }
  if (
    !booksSource.includes('id="second-edition-trailer"') ||
    booksSource.indexOf('id="second-edition-trailer"') < booksSource.indexOf('id="book-trailer"') ||
    !bookTrailerSource.includes("second-edition-book-trailer.mp4") ||
    !bookTrailerSource.includes("second-edition-book-trailer-poster.webp")
  ) {
    errors.push("The books hub must play the recut Second Edition trailer after the personal video.");
  }
  if (
    booksSource.includes("shortBookTrailer") ||
    booksSource.includes("book-trailer-short") ||
    bookTrailerSource.includes("shortBookTrailer") ||
    bookTrailerSource.includes("dental-practice-transitions-handbook-trailer")
  ) {
    errors.push("The original cut of the 31s trailer must stay removed from /books; use secondEditionTrailer.");
  }
  for (const leftover of [
    "videos/dental-practice-transitions-handbook-trailer.mp4",
    "videos/dental-practice-transitions-handbook-trailer-cover-poster.webp",
    "videos/dental-practice-transitions-handbook-trailer-poster.webp",
  ]) {
    try {
      await stat(path.join(publicDirectory, leftover));
      errors.push(`Retired 31s trailer asset must stay removed: public/${leftover}`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }
  const resourcesPageSource = await readFile(path.join(sourceDirectory, "components/pages/resources.tsx"), "utf8");
  const badgeOnAnnouncementArt = /<BestSellerBadge \/>\s*<Image\s+src=\{secondEditionAnnouncementImage\.src\}/g;
  for (const [name, source] of [["books.tsx", booksSource], ["resources.tsx", resourcesPageSource]] as const) {
    if ((source.match(/<BestSellerBadge/g) ?? []).length !== 1 || (source.match(badgeOnAnnouncementArt) ?? []).length !== 1) {
      errors.push(`${name} must render exactly one cover ribbon, directly on the Second Edition announcement art.`);
    }
  }
  if (!booksSource.includes("<BestSellerHeroBadge") || !booksSource.includes("action={<BestSellerHeroBadge />}")) {
    errors.push("The books hub must place a linked #1 Best Seller badge next to the hero title.");
  }
  const badgeSource = await readFile(path.join(sourceDirectory, "components/best-seller-badge.tsx"), "utf8");
  const badgeLabel = badgeSource.match(/BEST_SELLER_BADGE_LABEL = "([^"]+)"/)?.[1] ?? "";
  const heroLabel = badgeSource.match(/BEST_SELLER_HERO_LABEL = "([^"]+)"/)?.[1] ?? "";
  if (!badgeLabel.startsWith("Reached #1") || badgeLabel.length > 26 || !badgeSource.includes("whitespace-nowrap")) {
    errors.push("The cover Best Seller ribbon must be past tense (Amazon rank moves), short, and whitespace-nowrap.");
  }
  if (heroLabel !== "#1 Best Seller in Dentistry" || !badgeSource.includes("SECOND_EDITION.kindleUrl")) {
    errors.push("The linked hero badge must say #1 Best Seller in Dentistry and point at the Second Edition Kindle listing.");
  }
  for (const file of ["components/pages/home.tsx", "components/pages/michael-njo-dds.tsx"]) {
    const source = await readFile(path.join(sourceDirectory, file), "utf8").catch(() => "");
    if (source.includes("<BestSellerBadge")) {
      errors.push(`${file} must not overlay the cover ribbon on First Edition art.`);
    }
    if (!source.includes("<BestSellerHeroBadge")) {
      errors.push(`${file} must show the linked #1 Best Seller badge where the handbook is mentioned.`);
    }
  }

  if (!mediaSource.includes("Dr. Allen Budenz")) {
    errors.push("The tuxedo-and-medallion portrait must name Dr. Allen Budenz.");
  }
  if (mediaSource.includes("Allan Budenz") || mediaSource.includes("Alan Budenz")) {
    errors.push("Do not misspell Dr. Allen Budenz.");
  }
  const officeAssetMatch = mediaSource.match(
    /id: "office-strategy-group",[\s\S]*?names:\s*\[[\s\S]*?\],/,
  );
  const officeAsset = officeAssetMatch?.[0] ?? "";
  if (
    !mediaSource.includes(
      "On the board of an AI startup (in stealth mode): with the founder and board of directors, notably former Dean of University of the Pacific School of Dentistry, Nader Nadershahi.",
    )
  ) {
    errors.push(
      "The office leadership photo must use Mike's AI-startup caption and name Nader Nadershahi.",
    );
  }
  if (!officeAsset || /Chavez/i.test(officeAsset)) {
    errors.push(
      "The office leadership photo must name Nader Nadershahi only, not Interim Dean Chavez.",
    );
  }
  if (
    !mediaSource.includes(
      "Working closely with the University of the Pacific Arthur A Dugoni School of Dentistry, with Dean Nadershahi and Interim Dean Chavez.",
    )
  ) {
    errors.push(
      "The Dugoni collaboration photo must name Dean Nadershahi and Interim Dean Chavez.",
    );
  }
  if (/\bNader Shahi\b/.test(mediaSource)) {
    errors.push("Spell the former Pacific dean as Nader Nadershahi, not Nader Shahi.");
  }
  if (mediaSource.toLowerCase().includes("openai")) {
    errors.push("Do not name the AI startup.");
  }
  if (!mediaSource.includes("Los Angeles Panel of Experts dinner")) {
    errors.push("Recent LA Panel of Experts dinner photos belong in the editorial gallery.");
  }
  if (!mediaSource.includes("The Practice Blueprint dinner in Roseville, August 2026.")) {
    errors.push("The Roseville Practice Blueprint dinner collage belongs in the editorial gallery.");
  }

  if (errors.length > 0) {
    console.error("Media framing checks failed:\n");
    errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
  }

  console.log("Media framing checks passed.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
