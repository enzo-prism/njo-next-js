import { type CSSProperties } from "react";
import {
  AmbientToggle,
  GoldFlurry,
  Medallion,
  SeasonPlay,
  StarMap,
} from "@/components/seasonal/season-client";

export { AvatarLaurel } from "@/components/seasonal/season-client";

/*
 * Homepage pieces of the December "Season's Greetings" layer: gold foil, evergreen and warm light
 * on top of the navy brand. Every piece is hidden by default
 * (`.njo-season-only`) and revealed only by the <html data-njo-season>
 * attribute the head script sets before first paint, so nothing shifts and
 * nothing shows out of season. Art is CSS background SVGs from
 * public/seasonal/christmas-2026/ (see src/app/globals.css). See AGENTS.md
 * "Seasonal layer".
 */

/**
 * The hero greeting row: a navy chip with the greeting set in the brand's
 * serif in gold foil (it reads "Merry Christmas" on Dec 24-25 and "Happy New
 * Year" from Dec 26), the pause control for the looping decorations, and,
 * below the desktop breakpoint, the compact star chart tucked into the
 * hero's top-right corner. Greeting only: no hours, offers or claims.
 */
export function SeasonGreeting() {
  const from = (
    <span className="hidden lg:inline"> from Dr. Njo &amp; the Dental Strategies team</span>
  );
  return (
    <div className="njo-season-only njo-greeting-row">
      <p className="njo-greeting">
        <span aria-hidden="true" className="njo-art njo-art-star njo-greeting-star" />
        <span className="njo-greeting-text">
          <span className="njo-phase-advent">Season&rsquo;s Greetings{from}</span>
          <span className="njo-phase-eve">Merry Christmas{from}</span>
          <span className="njo-phase-newyear">Happy New Year{from}</span>
        </span>
      </p>
      <AmbientToggle />
      <StarMap variant="compact" />
    </div>
  );
}

/**
 * The hero's signature: a gilt foil frame that wraps the photo slideshow
 * (with a slow light sweep across the foil), a gold star chart of the
 * December sky above it, warm light pooling on the photo at dusk and night,
 * and a lit medallion on the frame's corner. Render inside the photo
 * column's `relative` wrapper.
 */
export function HeroWreath() {
  return (
    <div aria-hidden="true" className="njo-season-only njo-hero-art">
      <span className="njo-frame-glow" />
      <span className="njo-frame">
        <span className="njo-frame-sheen" />
        <span className="njo-frame-sheen njo-frame-sheen-ambient" />
      </span>
      <span className="njo-pool" />
      <StarMap variant="wide" />
      {NEW_YEAR_GLINTS.map((style, index) => (
        <span key={index} className="njo-art njo-art-star njo-ny-glint" style={style} />
      ))}
      <span className="njo-wreath-seal">
        <Medallion />
        {SPARKLES.map((style, index) => (
          <span key={index} className="njo-art njo-art-star njo-sparkle" style={style} />
        ))}
      </span>
    </div>
  );
}

// New Year week: champagne glints on the frame's corners.
const NEW_YEAR_GLINTS: readonly CSSProperties[] = [
  { top: -22, left: -20, width: 26, animationDelay: "0s" },
  { top: 18, left: -30, width: 14, animationDelay: "1.1s" },
  { top: -30, right: 46, width: 16, animationDelay: "0.6s" },
];

const SPARKLES: readonly CSSProperties[] = [
  { top: "-8%", left: "-6%", width: 18, animationDelay: "2s" },
  { top: "14%", right: "-6%", width: 12, animationDelay: "2.45s" },
];

/** Two ornaments that drop in on their threads from the top of the stats
 *  band (desktop only, in the band's top padding). */
export function StatsOrnaments() {
  return (
    <SeasonPlay className="njo-season-only njo-ornaments">
      <span className="njo-ornament" style={{ right: "6.5%" }}>
        <span className="njo-art njo-art-bauble njo-ornament-art" style={{ width: 30 }} />
      </span>
      <span className="njo-ornament" style={{ right: "3.2%" }}>
        <span className="njo-art njo-art-bauble-green njo-ornament-art" style={{ width: 24 }} />
      </span>
    </SeasonPlay>
  );
}

const BAND_STARS: readonly CSSProperties[] = [
  { top: "26%", left: "5%", width: 16, animationDelay: ".6s" },
  { top: "64%", left: "11%", width: 10, animationDelay: "1.2s" },
  { top: "34%", right: "6%", width: 14, animationDelay: ".9s" },
  { top: "70%", right: "12%", width: 11, animationDelay: "1.5s" },
];

/** Warm lights strung along the top of the closing band, foil stars in its
 *  side gutters, and a once-per-session gold flurry. */
export function ClosingBandLights() {
  return (
    <>
      <SeasonPlay className="njo-season-only njo-band pointer-events-none absolute inset-0">
        <span className="njo-lights" />
        {BAND_STARS.map((style, index) => (
          <span key={index} className="njo-art njo-art-star njo-band-star" style={style} />
        ))}
      </SeasonPlay>
      <GoldFlurry />
    </>
  );
}
