import { type CSSProperties } from "react";
import { GoldFlurry, SeasonPlay } from "@/components/seasonal/season-client";

/*
 * Homepage pieces of the December "Season's Greetings" layer: gold foil, evergreen and warm light
 * on top of the navy brand. Every piece is hidden by default
 * (`.njo-season-only`) and revealed only by the <html data-njo-season>
 * attribute the head script sets before first paint, so nothing shifts and
 * nothing shows out of season. Art is CSS background SVGs from
 * public/seasonal/christmas-2026/ (see src/app/globals.css). See AGENTS.md
 * "Seasonal layer".
 */

/** "Season's Greetings" chip at the top of the home hero. */
export function SeasonGreeting() {
  return (
    <p className="njo-season-only njo-greeting">
      <span aria-hidden="true" className="njo-art njo-art-sprig njo-greeting-sprig" />
      <span>
        Season&rsquo;s Greetings<span className="hidden sm:inline"> from Dr. Njo &amp; the Dental Strategies team</span>
      </span>
    </p>
  );
}

const SPARKLES: readonly CSSProperties[] = [
  { top: "-10%", left: "-8%", width: 18, animationDelay: "2s" },
  { top: "16%", right: "-4%", width: 12, animationDelay: "2.45s" },
  { top: "-16%", left: "62%", width: 14, animationDelay: "2.8s" },
];

/**
 * The hero's signature moment: a gold-foil mat traces around the photo,
 * then an evergreen wreath bound in gold ribbon sweeps into being over a
 * corner of the frame, its bow ties on, and three foil sparkles wink.
 * Render inside the photo column's `relative` wrapper.
 */
export function HeroWreath() {
  return (
    <div aria-hidden="true" className="njo-season-only">
      <span className="njo-frame" />
      <span className="njo-art njo-art-constellation njo-constellation" />
      <span className="njo-wreath-seal">
        <span className="njo-art njo-art-wreath njo-wreath" />
        <span className="njo-art njo-art-bow njo-bow" />
        {SPARKLES.map((style, index) => (
          <span key={index} className="njo-art njo-art-star njo-sparkle" style={style} />
        ))}
      </span>
    </div>
  );
}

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
