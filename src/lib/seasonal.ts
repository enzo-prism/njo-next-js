/* ------------------------------------------------------------------ *
 * Seasonal layer: a small, optional delight on top of the navy-and-gold
 * brand, never a re-theme. See AGENTS.md "Seasonal layer".
 *
 * Pages are statically rendered, so the season is decided in the browser by
 * a tiny inline <head> script (`buildSeasonScript`) that sets
 * <html data-njo-season="christmas"> before first paint. Decorations switch
 * on and off on Dr. Njo's local calendar day without a redeploy, and every
 * seasonal style in src/app/globals.css is keyed off that attribute. When
 * the visitor prefers reduced motion or has Save-Data on, the script also
 * sets data-njo-season-calm so the CSS shows the finished art with no
 * motion at all.
 *
 * This module has no imports so `tsx scripts/check-seasonal.ts` can load it
 * directly.
 * ------------------------------------------------------------------ */

export const SEASON_ATTRIBUTE = "data-njo-season";
/** Set alongside the season when motion must stay off (reduced motion, Save-Data). */
export const SEASON_CALM_ATTRIBUTE = "data-njo-season-calm";

/** `?season=christmas` previews, `?season=off` opts out, `?season=auto` resets. */
export const SEASON_QUERY_PARAM = "season";
/** localStorage: "off" keeps decorations off in this browser. */
export const SEASON_OPT_OUT_KEY = "njo-season";
/** sessionStorage: "1" forces the season on for this tab (previews/QA). */
export const SEASON_PREVIEW_KEY = "njo-season-preview";

export type SeasonName = "christmas";

export type SeasonalTheme = {
  readonly id: string;
  readonly name: SeasonName;
  /** Inclusive local calendar days (YYYY-MM-DD) in `timeZone`. */
  readonly startsOn: string;
  readonly endsOn: string;
  readonly timeZone: string;
  /** Seasonal favicon swapped in by the head script. */
  readonly icon: string;
};

/** The day after Thanksgiving through New Year's Eve, Pacific time (Dr. Njo
 *  is based in the Bay Area). Art lives in public/seasonal/christmas-2026/. */
export const christmas2026: SeasonalTheme = {
  id: "christmas-2026",
  name: "christmas",
  startsOn: "2026-11-27",
  endsOn: "2026-12-31",
  timeZone: "America/Los_Angeles",
  icon: "/seasonal/christmas-2026/icon.svg",
};

/** The season this build knows about, or null to ship no seasonal script. */
export const activeSeason: SeasonalTheme | null = christmas2026;

/** sessionStorage key: the closing-band gold flurry has played this session. */
export function goldFlurryStorageKey(theme: SeasonalTheme): string {
  return `njo-season-flurry:${theme.id}`;
}

/** YYYY-MM-DD for `now` on the theme's local calendar. */
export function seasonLocalDate(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(now);
}

export function isSeasonInRange(theme: SeasonalTheme, now: Date): boolean {
  const today = seasonLocalDate(now, theme.timeZone);
  return today >= theme.startsOn && today <= theme.endsOn;
}

/** Client helper: true when the active season is switched on for this page. */
export function seasonIsOn(): boolean {
  if (typeof document === "undefined" || !activeSeason) return false;
  return document.documentElement.getAttribute(SEASON_ATTRIBUTE) === activeSeason.name;
}

/** Client helper: seasonal motion is allowed for this visitor. */
export function seasonalMotionAllowed(): boolean {
  if (typeof document === "undefined") return false;
  return !document.documentElement.hasAttribute(SEASON_CALM_ATTRIBUTE);
}

/**
 * Inline <head> script. It runs synchronously before first paint, so
 * seasonal art never flashes in or shifts layout, and it fails closed (no
 * attribute) on any error. In season it also points the favicon links at
 * the seasonal icon (and keeps doing so, because Next can re-insert its
 * metadata <link>s), and restores the attribute if React ever resets
 * <html>'s attributes during a client re-render. Storage access is guarded
 * one call at a time because blocked site data makes even the
 * `localStorage` getter throw.
 */
export function buildSeasonScript(theme: SeasonalTheme): string {
  const config = JSON.stringify({
    attribute: SEASON_ATTRIBUTE,
    calm: SEASON_CALM_ATTRIBUTE,
    name: theme.name,
    startsOn: theme.startsOn,
    endsOn: theme.endsOn,
    timeZone: theme.timeZone,
    param: SEASON_QUERY_PARAM,
    optOutKey: SEASON_OPT_OUT_KEY,
    previewKey: SEASON_PREVIEW_KEY,
    icon: theme.icon,
  }).replace(/</g, "\\u003c");

  return `(function(c){try{
var d=document.documentElement;
function area(n){try{return window[n]||null}catch(e){return null}}
function get(s,k){try{return s?s.getItem(k):null}catch(e){return null}}
function put(s,k,v){try{if(s){if(v===null)s.removeItem(k);else s.setItem(k,v)}}catch(e){}}
var ls=area("localStorage"),ss=area("sessionStorage"),q=null;
try{q=new URLSearchParams(window.location.search).get(c.param)}catch(e){}
if(q==="off"){put(ls,c.optOutKey,"off");put(ss,c.previewKey,null)}
else if(q===c.name){put(ls,c.optOutKey,null);put(ss,c.previewKey,"1")}
else if(q==="auto"){put(ls,c.optOutKey,null);put(ss,c.previewKey,null)}
if(q==="off"||get(ls,c.optOutKey)==="off")return;
var on=q===c.name||get(ss,c.previewKey)==="1";
if(!on){var t=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:c.timeZone}).format(new Date());
on=/^\\d{4}-\\d{2}-\\d{2}$/.test(t)&&t>=c.startsOn&&t<=c.endsOn}
if(!on)return;
var calm=false;
try{calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
try{if(navigator.connection&&navigator.connection.saveData)calm=true}catch(e){}
function mark(){if(d.getAttribute(c.attribute)!==c.name)d.setAttribute(c.attribute,c.name);if(calm&&!d.hasAttribute(c.calm))d.setAttribute(c.calm,"")}
mark();
try{new MutationObserver(mark).observe(d,{attributes:true,attributeFilter:[c.attribute,c.calm]})}catch(e){}
function icons(){var l=document.querySelectorAll('link[rel~="icon"]');for(var i=0;i<l.length;i++){if(l[i].getAttribute("href")!==c.icon){l[i].setAttribute("href",c.icon);l[i].setAttribute("type","image/svg+xml");l[i].removeAttribute("sizes")}}}
icons();try{new MutationObserver(icons).observe(document.head,{childList:true})}catch(e){}
}catch(e){}})(${config});`;
}
