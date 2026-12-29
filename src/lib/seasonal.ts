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

/** Where in December we are: "advent" | "eve" | "newyear" (set by the head script). */
export const SEASON_PHASE_ATTRIBUTE = "data-njo-phase";
/** "day" | "dusk" | "night" on Dr. Njo's clock, re-checked every 10 minutes. */
export const SEASON_DAYPART_ATTRIBUTE = "data-njo-daypart";
/** Review-only overrides, ignored when the season is off: `?phase=eve`, `?daypart=night`. */
export const SEASON_PHASE_PARAM = "phase";
export const SEASON_DAYPART_PARAM = "daypart";
/**
 * Present while the analytics consent banner is undecided on a first visit,
 * so the hero medallion's one-off reveal waits instead of playing where the
 * banner may hide it. Released on the consent choice or after
 * `REVEAL_HOLD_MS`, whichever comes first.
 */
export const SEASON_HOLD_ATTRIBUTE = "data-njo-reveal-hold";
export const REVEAL_HOLD_MS = 8000;
/**
 * Set to "on" by the pause control once it is ready and the visitor has not
 * paused; every looping seasonal animation is keyed off it, so loops never
 * run without a working pause button (WCAG 2.2.2) and never in calm mode.
 */
export const SEASON_AMBIENT_ATTRIBUTE = "data-njo-ambient";
/** localStorage: "paused" keeps the looping decorations still in this browser. */
export const SEASON_AMBIENT_KEY = "njo-season-ambient";

/** Mirrors src/lib/analytics-events.ts (checked by scripts/check-seasonal.ts);
 *  duplicated so this module stays import-free. */
export const CONSENT_STORAGE_KEY = "dental-strategies-analytics-consent-v1";
export const CONSENT_CHANGE_EVENT = "dental-strategies:analytics-consent-change";

export type SeasonPhase = "advent" | "eve" | "newyear";
export type SeasonDaypart = "day" | "dusk" | "night";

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
  /** First local day of the Christmas Eve/Day phase and of the New Year phase. */
  readonly eveStartsOn: string;
  readonly newYearStartsOn: string;
  /** Local sunset (minutes after midnight) from each listed day onward. */
  readonly sunsets: readonly (readonly [day: string, minutes: number])[];
  /** Dusk runs this many minutes either side of sunset. */
  readonly duskMinutes: number;
  /** Night lasts until this minute of the morning. */
  readonly dawnMinutes: number;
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
  eveStartsOn: "2026-12-24",
  newYearStartsOn: "2026-12-26",
  // San Francisco Bay Area sunsets, a week at a time (16:52, 16:50 ... 16:59).
  sunsets: [
    ["2026-11-27", 16 * 60 + 52],
    ["2026-12-01", 16 * 60 + 51],
    ["2026-12-05", 16 * 60 + 50],
    ["2026-12-12", 16 * 60 + 51],
    ["2026-12-19", 16 * 60 + 53],
    ["2026-12-26", 16 * 60 + 57],
  ],
  duskMinutes: 30,
  dawnMinutes: 6 * 60 + 45,
};

/** The season this build knows about, or null to ship no seasonal script. */
// Keep the complete artwork available for preview. End automatic display after Christmas Day.
export const activeSeason: SeasonalTheme | null = { ...christmas2026, endsOn: "2026-12-25" };

/** sessionStorage key: the closing-band gold flurry has played this session. */
export function goldFlurryStorageKey(theme: SeasonalTheme): string {
  return `njo-season-flurry:${theme.id}`;
}

/** sessionStorage key: the hero's once-per-session eve or New Year moment has played. */
export function heroMomentStorageKey(theme: SeasonalTheme, phase: SeasonPhase): string {
  return `njo-season-moment:${theme.id}:${phase}`;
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

/** "HH:MM" wall-clock minutes after midnight for `now` in `timeZone`. */
export function seasonLocalMinutes(now: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return (value("hour") % 24) * 60 + value("minute");
}

export function seasonPhase(theme: SeasonalTheme, now: Date): SeasonPhase {
  const today = seasonLocalDate(now, theme.timeZone);
  if (today >= theme.newYearStartsOn) return "newyear";
  if (today >= theme.eveStartsOn) return "eve";
  return "advent";
}

export function seasonDaypart(theme: SeasonalTheme, now: Date): SeasonDaypart {
  const today = seasonLocalDate(now, theme.timeZone);
  const minutes = seasonLocalMinutes(now, theme.timeZone);
  let sunset = theme.sunsets[0]?.[1] ?? 17 * 60;
  for (const [day, value] of theme.sunsets) if (today >= day) sunset = value;
  if (minutes >= sunset - theme.duskMinutes && minutes < sunset + theme.duskMinutes) return "dusk";
  if (minutes >= sunset + theme.duskMinutes || minutes < theme.dawnMinutes) return "night";
  return "day";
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

/** Client helper: the phase the head script chose ("advent" if unset). */
export function currentSeasonPhase(): SeasonPhase {
  if (typeof document === "undefined") return "advent";
  const value = document.documentElement.getAttribute(SEASON_PHASE_ATTRIBUTE);
  return value === "eve" || value === "newyear" ? value : "advent";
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
    phase: SEASON_PHASE_ATTRIBUTE,
    daypart: SEASON_DAYPART_ATTRIBUTE,
    phaseParam: SEASON_PHASE_PARAM,
    daypartParam: SEASON_DAYPART_PARAM,
    eve: theme.eveStartsOn,
    newYear: theme.newYearStartsOn,
    sunsets: theme.sunsets,
    dusk: theme.duskMinutes,
    dawn: theme.dawnMinutes,
    hold: SEASON_HOLD_ATTRIBUTE,
    holdMs: REVEAL_HOLD_MS,
    consentKey: CONSENT_STORAGE_KEY,
    consentEvent: CONSENT_CHANGE_EVENT,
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
var qp=null,qd=null;
try{var u=new URLSearchParams(window.location.search);qp=u.get(c.phaseParam);qd=u.get(c.daypartParam)}catch(e){}
var ph="advent",dp="day",hold=false;
function stamp(){try{var o={},p=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:c.timeZone}).formatToParts(new Date());
for(var i=0;i<p.length;i++)o[p[i].type]=p[i].value;
var day=o.year+"-"+o.month+"-"+o.day,m=(+o.hour%24)*60+ +o.minute,s=c.sunsets[0][1];
for(i=0;i<c.sunsets.length;i++)if(day>=c.sunsets[i][0])s=c.sunsets[i][1];
ph=day>=c.newYear?"newyear":day>=c.eve?"eve":"advent";
dp=m>=s-c.dusk&&m<s+c.dusk?"dusk":m>=s+c.dusk||m<c.dawn?"night":"day"}catch(e){}
if(/^(advent|eve|newyear)$/.test(qp))ph=qp;
if(/^(day|dusk|night)$/.test(qd))dp=qd}
function mark(){if(d.getAttribute(c.attribute)!==c.name)d.setAttribute(c.attribute,c.name);if(calm&&!d.hasAttribute(c.calm))d.setAttribute(c.calm,"");
if(d.getAttribute(c.phase)!==ph)d.setAttribute(c.phase,ph);if(d.getAttribute(c.daypart)!==dp)d.setAttribute(c.daypart,dp);
if(hold&&!d.hasAttribute(c.hold))d.setAttribute(c.hold,"")}
stamp();
if(!calm){var cs=null;try{cs=area("localStorage");cs=cs?cs.getItem(c.consentKey):null}catch(e){cs=null}
if(cs!=="accepted"&&cs!=="declined"){hold=true;
var free=function(){hold=false;d.removeAttribute(c.hold)};
try{window.addEventListener(c.consentEvent,free)}catch(e){}
try{window.setTimeout(free,c.holdMs)}catch(e){}}}
mark();
try{window.setInterval(function(){stamp();mark()},6e5)}catch(e){}
try{new MutationObserver(mark).observe(d,{attributes:true,attributeFilter:[c.attribute,c.calm,c.phase,c.daypart,c.hold]})}catch(e){}
function icons(){var l=document.querySelectorAll('link[rel~="icon"]');for(var i=0;i<l.length;i++){if(l[i].getAttribute("href")!==c.icon){l[i].setAttribute("href",c.icon);l[i].setAttribute("type","image/svg+xml");l[i].removeAttribute("sizes")}}}
icons();try{new MutationObserver(icons).observe(document.head,{childList:true})}catch(e){}
}catch(e){}})(${config});`;
}
