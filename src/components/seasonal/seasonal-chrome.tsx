import { activeSeason, buildSeasonScript } from "@/lib/seasonal";

/*
 * Seasonal pieces used in shared chrome (layout <head>, header, footer and
 * the 404). They import no client code, so no route's JS grows; each is
 * hidden by default (`.njo-season-only`) and revealed only by the
 * <html data-njo-season> attribute. See AGENTS.md "Seasonal layer".
 */

/** Inline <head> script that switches the season on before first paint. */
export function SeasonScript() {
  if (!activeSeason) return null;
  return (
    <script
      id="njo-season"
      // Static, build-time string with no user input.
      dangerouslySetInnerHTML={{ __html: buildSeasonScript(activeSeason) }}
    />
  );
}

/** A small foil sparkle that winks beside the header logo. */
export function HeaderSparkle() {
  return <span aria-hidden="true" className="njo-season-only njo-art njo-art-star njo-header-sparkle" />;
}

/** Garland and greeting at the top of the site footer (all routes; no JS). */
export function FooterGreeting() {
  return (
    <div className="njo-season-only njo-footer-greeting">
      <span aria-hidden="true" className="njo-garland" />
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 pb-2 pt-12 text-center sm:px-6">
        <span aria-hidden="true" className="njo-art njo-art-wreath njo-footer-wreath" />
        <p className="njo-footer-title font-serif">Season&rsquo;s Greetings</p>
        <p className="max-w-xl text-balance text-sm leading-relaxed text-slate-300">
          Wishing you, your team, and your patients a joyful holiday season and a prosperous new year.
          <span className="mt-1 block text-slate-400">&mdash; Dr. Michael Njo &amp; Dental Strategies</span>
        </p>
      </div>
    </div>
  );
}

/** A foil-stamped ornament that swings in on the 404 page. */
export function NotFoundOrnament() {
  return (
    <span aria-hidden="true" className="njo-season-only njo-404-ornament">
      <span className="njo-art njo-art-bauble njo-404-bauble" />
    </span>
  );
}
