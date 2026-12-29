import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  ANALYTICS_CONSENT_CHANGE_EVENT,
  ANALYTICS_CONSENT_STORAGE_KEY,
} from "@/lib/analytics-events";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  REVEAL_HOLD_MS,
  SEASON_AMBIENT_ATTRIBUTE,
  SEASON_ATTRIBUTE,
  SEASON_CALM_ATTRIBUTE,
  SEASON_DAYPART_ATTRIBUTE,
  SEASON_HOLD_ATTRIBUTE,
  SEASON_OPT_OUT_KEY,
  SEASON_PHASE_ATTRIBUTE,
  SEASON_PREVIEW_KEY,
  activeSeason,
  buildSeasonScript,
  christmas2026,
  isSeasonInRange,
  seasonDaypart,
  seasonLocalDate,
  seasonPhase,
} from "@/lib/seasonal";

/*
 * Seasonal layer checks (see AGENTS.md "Seasonal layer"):
 *  1. The date gate: Nov 27 - Dec 31 2026 on Pacific local days.
 *  2. The inline <head> script, run against a fake browser: preview and
 *     opt-out params, storage, fail-closed behaviour, calm flag, favicon swap.
 *  3. The time arc: phase (advent / eve / newyear) and daypart (day / dusk /
 *     night) boundaries, in the library and in the head script, plus the
 *     consent-banner reveal hold.
 *  4. The seasonal CSS: motion only on transform/opacity/clip-path, one-off
 *     animations end within 5s, loops only behind the pause control
 *     (data-njo-ambient), motion off for reduced motion and Save-Data, and
 *     every referenced art file exists.
 */

const root = process.cwd();

// ---------------------------------------------------------------- 1. Gate

const at = (iso: string) => new Date(iso);

// Pacific is UTC-8 in late November and December 2026.
assert.ok(activeSeason);
assert.equal(isSeasonInRange(activeSeason, at("2026-12-26T07:59:59Z")), true);
assert.equal(isSeasonInRange(activeSeason, at("2026-12-26T08:00:00Z")), false);
assert.equal(isSeasonInRange(christmas2026, at("2026-11-27T07:59:59Z")), false, "Nov 26 23:59 PT is off");
assert.equal(isSeasonInRange(christmas2026, at("2026-11-27T08:00:00Z")), true, "Nov 27 00:00 PT is on");
assert.equal(isSeasonInRange(christmas2026, at("2026-12-25T18:00:00Z")), true, "Christmas Day is on");
assert.equal(isSeasonInRange(christmas2026, at("2027-01-01T07:59:59Z")), true, "Dec 31 23:59 PT is on");
assert.equal(isSeasonInRange(christmas2026, at("2027-01-01T08:00:00Z")), false, "Jan 1 00:00 PT is off");
assert.equal(isSeasonInRange(christmas2026, at("2026-07-04T12:00:00Z")), false, "summer is off");
assert.equal(isSeasonInRange(christmas2026, at("2027-12-01T12:00:00Z")), false, "next year's December is off");
assert.equal(seasonLocalDate(at("2026-11-27T08:00:00Z"), "America/Los_Angeles"), "2026-11-27");

// ---------------------------------------------------- 2. Head script (fake DOM)

type Store = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

function makeStore(seed: Record<string, string> = {}): Store & { data: Map<string, string> } {
  const data = new Map(Object.entries(seed));
  return {
    data,
    getItem: (k) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k, v) => void data.set(k, String(v)),
    removeItem: (k) => void data.delete(k),
  };
}

class FakeElement {
  attrs = new Map<string, string>();
  constructor(seed: Record<string, string> = {}) {
    for (const [k, v] of Object.entries(seed)) this.attrs.set(k, v);
  }
  getAttribute(k: string) {
    return this.attrs.has(k) ? (this.attrs.get(k) as string) : null;
  }
  setAttribute(k: string, v: string) {
    this.attrs.set(k, String(v));
  }
  hasAttribute(k: string) {
    return this.attrs.has(k);
  }
  removeAttribute(k: string) {
    this.attrs.delete(k);
  }
}

type RunOptions = {
  now: string;
  search?: string;
  local?: ReturnType<typeof makeStore>;
  session?: ReturnType<typeof makeStore>;
  blockedStorage?: boolean;
  reducedMotion?: boolean;
  saveData?: boolean;
  brokenIntl?: boolean;
  listeners?: Map<string, () => void>;
  timers?: { fn: () => void; ms: number }[];
};

function runScript(options: RunOptions) {
  const html = new FakeElement();
  const links = [
    new FakeElement({ rel: "icon", href: "/favicon.ico", sizes: "any" }),
    new FakeElement({ rel: "apple-touch-icon", href: "/apple-touch-icon.png" }),
    new FakeElement({ rel: "shortcut icon", href: "/favicon-32x32.png", type: "image/png" }),
  ];
  const local = options.local ?? makeStore();
  const session = options.session ?? makeStore();
  const window: Record<string, unknown> = {
    location: { search: options.search ?? "" },
    matchMedia: (query: string) => ({ matches: Boolean(options.reducedMotion) && query.includes("reduce") }),
  };
  if (options.listeners) {
    const listeners = options.listeners;
    window.addEventListener = (name: string, fn: () => void) => void listeners.set(name, fn);
  }
  if (options.timers) {
    const timers = options.timers;
    window.setTimeout = (fn: () => void, ms: number) => void timers.push({ fn, ms });
  }
  if (options.blockedStorage) {
    Object.defineProperty(window, "localStorage", { get: () => { throw new Error("SecurityError"); } });
    Object.defineProperty(window, "sessionStorage", { get: () => { throw new Error("SecurityError"); } });
  } else {
    window.localStorage = local;
    window.sessionStorage = session;
  }
  const document = {
    documentElement: html,
    head: {},
    querySelectorAll: (selector: string) => {
      assert.equal(selector, 'link[rel~="icon"]');
      return links.filter((l) => (l.getAttribute("rel") ?? "").split(/\s+/).includes("icon"));
    },
  };
  const navigator = { connection: options.saveData ? { saveData: true } : undefined };
  const fixed = new Date(options.now).getTime();
  const FakeDate = class extends Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(fixed);
      else super(...(args as [number]));
    }
  };
  const FakeIntl = options.brokenIntl
    ? { DateTimeFormat: function () { throw new RangeError("Invalid time zone"); } }
    : Intl;
  class FakeObserver {
    observe() {}
    disconnect() {}
  }

  const run = new Function(
    "window",
    "document",
    "navigator",
    "Date",
    "Intl",
    "URLSearchParams",
    "MutationObserver",
    buildSeasonScript(christmas2026),
  );
  run(window, document, navigator, FakeDate, FakeIntl, URLSearchParams, FakeObserver);

  return {
    html,
    season: html.getAttribute(SEASON_ATTRIBUTE),
    calm: html.hasAttribute(SEASON_CALM_ATTRIBUTE),
    phase: html.getAttribute(SEASON_PHASE_ATTRIBUTE),
    daypart: html.getAttribute(SEASON_DAYPART_ATTRIBUTE),
    hold: html.hasAttribute(SEASON_HOLD_ATTRIBUTE),
    links,
    local,
    session,
  };
}

const IN = "2026-12-10T20:00:00Z";
const OUT = "2026-10-10T20:00:00Z";

// Date gate inside the script.
assert.equal(runScript({ now: "2026-11-27T07:59:59Z" }).season, null, "script: day before is off");
assert.equal(runScript({ now: "2026-11-27T08:00:00Z" }).season, "christmas", "script: first day is on");
assert.equal(runScript({ now: "2027-01-01T07:59:59Z" }).season, "christmas", "script: Dec 31 is on");
assert.equal(runScript({ now: "2027-01-01T08:00:00Z" }).season, null, "script: Jan 1 is off");

// In season: favicon links point at the seasonal icon, apple-touch-icon untouched.
{
  const result = runScript({ now: IN });
  assert.equal(result.calm, false);
  const [icon, apple, shortcut] = result.links;
  assert.equal(icon.getAttribute("href"), christmas2026.icon);
  assert.equal(icon.getAttribute("type"), "image/svg+xml");
  assert.equal(icon.hasAttribute("sizes"), false);
  assert.equal(shortcut.getAttribute("href"), christmas2026.icon);
  assert.equal(apple.getAttribute("href"), "/apple-touch-icon.png");
}

// Out of season: nothing changes.
{
  const result = runScript({ now: OUT });
  assert.equal(result.season, null);
  assert.equal(result.links[0].getAttribute("href"), "/favicon.ico");
}

// ?season=christmas previews out of season and sticks for the tab.
{
  const session = makeStore();
  assert.equal(runScript({ now: OUT, search: "?season=christmas", session }).season, "christmas");
  assert.equal(session.data.get(SEASON_PREVIEW_KEY), "1");
  assert.equal(runScript({ now: OUT, session }).season, "christmas", "preview persists in the tab");
}

// ?season=off opts out in season and persists in this browser.
{
  const local = makeStore();
  const session = makeStore({ [SEASON_PREVIEW_KEY]: "1" });
  assert.equal(runScript({ now: IN, search: "?season=off", local, session }).season, null);
  assert.equal(local.data.get(SEASON_OPT_OUT_KEY), "off");
  assert.equal(session.data.has(SEASON_PREVIEW_KEY), false);
  assert.equal(runScript({ now: IN, local }).season, null, "opt-out persists");

  // ?season=auto clears both and returns to the calendar.
  const reset = runScript({ now: IN, search: "?season=auto", local, session });
  assert.equal(reset.season, "christmas");
  assert.equal(local.data.has(SEASON_OPT_OUT_KEY), false);
  assert.equal(runScript({ now: OUT, search: "?season=auto", session: makeStore({ [SEASON_PREVIEW_KEY]: "1" }) }).season, null);
}

// Calm flag for reduced motion and Save-Data.
assert.equal(runScript({ now: IN, reducedMotion: true }).calm, true);
assert.equal(runScript({ now: IN, saveData: true }).calm, true);
assert.equal(runScript({ now: OUT, reducedMotion: true }).calm, false, "no calm flag out of season");

// Fails closed: a broken Intl never turns the season on, and blocked storage
// still follows the calendar.
assert.equal(runScript({ now: IN, brokenIntl: true }).season, null, "Intl failure fails closed");
assert.equal(runScript({ now: IN, blockedStorage: true }).season, "christmas");
assert.equal(runScript({ now: OUT, blockedStorage: true }).season, null);
assert.equal(runScript({ now: OUT, blockedStorage: true, search: "?season=christmas" }).season, "christmas");

// The script must not be able to close its own <script> tag.
assert.ok(!buildSeasonScript(christmas2026).includes("</"), "script contains no closing tag sequence");

// ------------------------------------------------- 3. Time arc and reveal hold

// Phase: local midnight Dec 24 (eve), Dec 26 (New Year), Jan 1 (off).
const phaseCases: [string, string | null, string][] = [
  ["2026-11-27T08:00:00Z", "advent", "first day is advent"],
  ["2026-12-24T07:59:59Z", "advent", "Dec 23 23:59 PT is advent"],
  ["2026-12-24T08:00:00Z", "eve", "Dec 24 00:00 PT is eve"],
  ["2026-12-26T07:59:59Z", "eve", "Dec 25 23:59 PT is eve"],
  ["2026-12-26T08:00:00Z", "newyear", "Dec 26 00:00 PT is New Year"],
  ["2027-01-01T07:59:59Z", "newyear", "Dec 31 23:59 PT is New Year"],
];
for (const [iso, expected, label] of phaseCases) {
  assert.equal(seasonPhase(christmas2026, at(iso)), expected, `lib: ${label}`);
  assert.equal(runScript({ now: iso }).phase, expected, `script: ${label}`);
}
{
  const jan1 = runScript({ now: "2027-01-01T08:00:00Z" });
  assert.equal(jan1.season, null, "Jan 1 00:00 PT: season off");
  assert.equal(jan1.phase, null, "Jan 1 00:00 PT: no phase");
  assert.equal(jan1.daypart, null, "Jan 1 00:00 PT: no daypart");
  assert.equal(runScript({ now: OUT, search: "?phase=eve&daypart=night" }).phase, null, "params ignored out of season");
}

// Daypart: Dec 10 sunset is 16:50 PT, so dusk is 16:20-17:19 and night runs
// from 17:20 until 06:45. (Dec 10 PT = UTC-8.)
const daypartCases: [string, string, string][] = [
  ["2026-12-10T14:44:59Z", "night", "06:44 is night"],
  ["2026-12-10T14:45:00Z", "day", "06:45 is day"],
  ["2026-12-11T00:19:59Z", "day", "16:19 is day"],
  ["2026-12-11T00:20:00Z", "dusk", "16:20 is dusk"],
  ["2026-12-11T01:19:59Z", "dusk", "17:19 is dusk"],
  ["2026-12-11T01:20:00Z", "night", "17:20 is night"],
  ["2026-12-11T07:59:00Z", "night", "23:59 is night"],
];
for (const [iso, expected, label] of daypartCases) {
  assert.equal(seasonDaypart(christmas2026, at(iso)), expected, `lib: ${label}`);
  assert.equal(runScript({ now: iso }).daypart, expected, `script: ${label}`);
}
// The sunset table moves the window: Dec 28 sunset is 16:57, so 16:26 is day.
assert.equal(seasonDaypart(christmas2026, at("2026-12-29T00:26:00Z")), "day", "Dec 28 16:26 is day");
assert.equal(seasonDaypart(christmas2026, at("2026-12-29T00:27:00Z")), "dusk", "Dec 28 16:27 is dusk");
assert.equal(runScript({ now: "2026-12-29T00:27:00Z" }).daypart, "dusk");

// Review params override, but only valid values.
{
  const preview = runScript({ now: IN, search: "?season=christmas&phase=newyear&daypart=dusk" });
  assert.equal(preview.phase, "newyear");
  assert.equal(preview.daypart, "dusk");
  const junk = runScript({ now: "2026-12-10T20:00:00Z", search: "?phase=summer&daypart=noon" });
  assert.equal(junk.phase, "advent");
  assert.equal(junk.daypart, "day");
}

// Consent hold: undecided first visit holds the medallion reveal; the choice
// or the 8s timer releases it; a stored choice or calm mode never holds.
assert.equal(CONSENT_STORAGE_KEY, ANALYTICS_CONSENT_STORAGE_KEY, "consent key mirrors analytics-events");
assert.equal(CONSENT_CHANGE_EVENT, ANALYTICS_CONSENT_CHANGE_EVENT, "consent event mirrors analytics-events");
{
  const listeners = new Map<string, () => void>();
  const timers: { fn: () => void; ms: number }[] = [];
  const first = runScript({ now: IN, listeners, timers });
  assert.equal(first.hold, true, "undecided consent holds the reveal");
  assert.ok(timers.some((t) => t.ms === REVEAL_HOLD_MS), "8s fallback scheduled");
  listeners.get(CONSENT_CHANGE_EVENT)?.();
  assert.equal(first.html.hasAttribute(SEASON_HOLD_ATTRIBUTE), false, "consent choice releases the hold");

  const timed = runScript({ now: IN, timers: (timers.length = 0, timers) });
  timers.find((t) => t.ms === REVEAL_HOLD_MS)?.fn();
  assert.equal(timed.html.hasAttribute(SEASON_HOLD_ATTRIBUTE), false, "timer releases the hold");

  const decided = runScript({ now: IN, local: makeStore({ [CONSENT_STORAGE_KEY]: "declined" }) });
  assert.equal(decided.hold, false, "decided consent: no hold");
  assert.equal(runScript({ now: IN, reducedMotion: true }).hold, false, "calm: no hold");
  assert.equal(runScript({ now: OUT }).hold, false, "out of season: no hold");
}

// ---------------------------------------------------------------- 4. CSS

const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");

// Keyframes animate only compositor-friendly properties.
const allowed = new Set(["transform", "opacity", "clip-path"]);
const keyframes = /@keyframes\s+(njo-[\w-]+)\s*\{/g;
let match: RegExpExecArray | null;
let keyframeCount = 0;
while ((match = keyframes.exec(css))) {
  keyframeCount += 1;
  let index = keyframes.lastIndex;
  let depth = 1;
  while (depth > 0) {
    if (css[index] === "{") depth += 1;
    else if (css[index] === "}") depth -= 1;
    index += 1;
  }
  const body = css.slice(keyframes.lastIndex, index - 1);
  for (const property of body.matchAll(/([a-z-]+)\s*:/g)) {
    assert.ok(allowed.has(property[1]), `@keyframes ${match[1]} animates ${property[1]}`);
  }
}
assert.ok(keyframeCount > 5, "seasonal keyframes found");

// One-off animations finish within 5 seconds (delay + duration x count).
// Looping (infinite) seasonal animations are allowed only in rules keyed off
// html[data-njo-ambient="on"], which only the pause control sets.
const seconds = (token: string) => (token.endsWith("ms") ? Number(token.slice(0, -2)) / 1000 : Number(token.slice(0, -1)));
const cssRules = css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
let loopCount = 0;
for (const rule of cssRules.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const selector = rule[1].trim();
  for (const declaration of rule[2].matchAll(/animation:\s*([^;]+);/g)) {
    const value = declaration[1].replace(/\s+/g, " ").trim();
    if (!value.includes("njo-")) continue;
    for (const part of value.replace(/\([^)]*\)/g, "()").split(",")) {
      if (/\binfinite\b/.test(part)) {
        loopCount += 1;
        const gated = selector.split(",").every((s) => s.includes(`[${SEASON_AMBIENT_ATTRIBUTE}="on"]`));
        assert.ok(gated, `looping animation must sit behind the pause control: ${selector}`);
        continue;
      }
      const tokens = part.trim().split(" ");
      const times = tokens.filter((t) => /^[\d.]+m?s$/.test(t)).map(seconds);
      const count = Number(tokens.find((t) => /^\d+(\.\d+)?$/.test(t)) ?? 1);
      if (times.length === 0) continue; // var()-driven (gold flakes, confetti), checked below
      const end = (times[1] ?? 0) + times[0] * count;
      assert.ok(end <= 5, `animation "${part.trim()}" ends at ${end.toFixed(2)}s`);
    }
  }
}
assert.ok(loopCount >= 4, "ambient loops found");
// The pause control is a real toggle button with a name, and calm hides it.
const clientSource = readFileSync(path.join(root, "src/components/seasonal/season-client.tsx"), "utf8");
assert.match(clientSource, /<button[\s\S]*?type="button"[\s\S]*?aria-pressed=\{paused\}[\s\S]*?aria-label="Pause holiday animations"/);
assert.match(css, /html\[data-njo-season-calm\] \.njo-ambient-toggle\s*\{\s*display:\s*none !important/);
assert.match(css, /\.njo-ambient-toggle:focus-visible\s*\{\s*outline:/);

// Inline delays on the hero sparkles and band stars add to their CSS runs.
const home = readFileSync(path.join(root, "src/components/seasonal/seasonal-home.tsx"), "utf8");
function cssRun(selector: string) {
  // The selector must start its line, so ambient-gated variants of the same
  // rule (which add a looping animation) are not mistaken for the one-off.
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rule = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{[^}]*animation:\\s*([^;]+);`));
  assert.ok(rule, `animation rule for ${selector}`);
  const tokens = rule[1].replace(/\([^)]*\)/g, "()").trim().split(/\s+/);
  const times = tokens.filter((t) => /^[\d.]+m?s$/.test(t)).map(seconds);
  const count = Number(tokens.find((t) => /^\d+(\.\d+)?$/.test(t)) ?? 1);
  return (times[1] ?? 0) + times[0] * count;
}
function inlineDelays(listName: string) {
  const list = home.match(new RegExp(`const ${listName}[^=]*= \\[([\\s\\S]*?)\\];`));
  assert.ok(list, `${listName} found`);
  return [...list[1].matchAll(/animationDelay: "([\d.]+)s"/g)].map((m) => Number(m[1]));
}
for (const [list, selector] of [
  ["SPARKLES", "html:not([data-njo-reveal-hold]) .njo-sparkle"],
  ["NEW_YEAR_GLINTS", 'html[data-njo-phase="newyear"] .njo-ny-glint'],
  ["BAND_STARS", ".njo-band[data-play] .njo-band-star"],
] as const) {
  const run = cssRun(selector);
  for (const delay of inlineDelays(list)) {
    assert.ok(delay + run <= 5, `${list} item ends at ${(delay + run).toFixed(2)}s`);
  }
}

const client = readFileSync(path.join(root, "src/components/seasonal/season-client.tsx"), "utf8");
const flakes = [...client.matchAll(/"--njo-d": "([\d.]+)s", "--njo-delay": "([\d.]+)s"/g)];
assert.ok(flakes.length >= 8, "gold flakes found");
for (const [, duration, delay] of flakes) {
  assert.ok(Number(duration) + Number(delay) <= 5, `gold flake ends at ${Number(duration) + Number(delay)}s`);
}
const confetti = [...client.matchAll(/\{ left: "[\d.]+%", "--njo-d": "([\d.]+)s", "--njo-delay": "([\d.]+)s"/g)];
assert.ok(confetti.length >= 6, "New Year confetti found");
for (const [, duration, delay] of confetti) {
  assert.ok(Number(duration) + Number(delay) <= 5, `confetti ends at ${Number(duration) + Number(delay)}s`);
}
// Particle budget: at most 40 on desktop (wide chart) and 20 on phones (compact).
const listLength = (name: string) => {
  const list = client.match(new RegExp(`const ${name}[^=]*= \\[([\\s\\S]*?)\\];`));
  assert.ok(list, `${name} found`);
  return (list[1].match(/\{/g) ?? []).length;
};
const desktopParticles = listLength("WIDE_STARS") + listLength("WIDE_DUST") + listLength("CONFETTI");
const phoneParticles = listLength("COMPACT_STARS") + listLength("COMPACT_DUST");
assert.ok(desktopParticles <= 40, `desktop particles ${desktopParticles} <= 40`);
assert.ok(phoneParticles <= 20, `phone particles ${phoneParticles} <= 20`);

// Hidden by default, outside Tailwind layers; motion off when calm or reduced.
assert.match(css, /\.njo-season-only\s*\{\s*display:\s*none\s*!important/);
assert.match(css, /html\[data-njo-season-calm\] \.njo-season-only[^{]*\{\s*animation:\s*none !important/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.njo-season-only,/);

// Every art file the CSS or the head script points at exists.
const art = new Set([...css.matchAll(/url\(["']?(\/seasonal\/[^"')]+)/g)].map((m) => m[1]));
art.add(christmas2026.icon);
assert.ok(art.size >= 8, "seasonal art referenced");
for (const file of art) {
  assert.ok(existsSync(path.join(root, "public", file)), `missing seasonal art ${file}`);
}

// The root layout ships the head script.
const layout = readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");
assert.match(layout, /<SeasonScript \/>/);

console.log(
  `check:seasonal passed (${keyframeCount} keyframes, ${loopCount} gated loops, ${art.size} art files, ` +
    `${desktopParticles}/${phoneParticles} desktop/phone particles)`,
);
