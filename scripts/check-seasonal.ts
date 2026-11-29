import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  SEASON_ATTRIBUTE,
  SEASON_CALM_ATTRIBUTE,
  SEASON_OPT_OUT_KEY,
  SEASON_PREVIEW_KEY,
  buildSeasonScript,
  christmas2026,
  isSeasonInRange,
  seasonLocalDate,
} from "@/lib/seasonal";

/*
 * Seasonal layer checks (see AGENTS.md "Seasonal layer"):
 *  1. The date gate: Nov 27 - Dec 31 2026 on Pacific local days.
 *  2. The inline <head> script, run against a fake browser: preview and
 *     opt-out params, storage, fail-closed behaviour, calm flag, favicon swap.
 *  3. The seasonal CSS: motion only on transform/opacity/clip-path, one-off
 *     animations end within 5s, motion off for reduced motion and Save-Data,
 *     and every referenced art file exists.
 */

const root = process.cwd();

// ---------------------------------------------------------------- 1. Gate

const at = (iso: string) => new Date(iso);

// Pacific is UTC-8 in late November and December 2026.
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
    season: html.getAttribute(SEASON_ATTRIBUTE),
    calm: html.hasAttribute(SEASON_CALM_ATTRIBUTE),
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

// ---------------------------------------------------------------- 3. CSS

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
const seconds = (token: string) => (token.endsWith("ms") ? Number(token.slice(0, -2)) / 1000 : Number(token.slice(0, -1)));
for (const declaration of css.matchAll(/animation:\s*([^;]+);/g)) {
  const value = declaration[1].replace(/\s+/g, " ").trim();
  if (!value.includes("njo-")) continue;
  for (const part of value.replace(/\([^)]*\)/g, "()").split(",")) {
    assert.ok(!/\binfinite\b/.test(part), `no infinite seasonal animation: ${part}`);
    const tokens = part.trim().split(" ");
    const times = tokens.filter((t) => /^[\d.]+m?s$/.test(t)).map(seconds);
    const count = Number(tokens.find((t) => /^\d+(\.\d+)?$/.test(t)) ?? 1);
    if (times.length === 0) continue; // var()-driven (gold flakes), checked below
    const end = (times[1] ?? 0) + times[0] * count;
    assert.ok(end <= 5, `animation "${part.trim()}" ends at ${end.toFixed(2)}s`);
  }
}
// Inline delays on the hero sparkles and band stars add to their CSS runs.
const home = readFileSync(path.join(root, "src/components/seasonal/seasonal-home.tsx"), "utf8");
function cssRun(selector: string) {
  const rule = css.match(new RegExp(`${selector.replace(/[.[\]]/g, "\\$&")}\\s*\\{[^}]*animation:\\s*([^;]+);`));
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
  ["SPARKLES", ".njo-sparkle"],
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

console.log(`check:seasonal passed (${keyframeCount} keyframes, ${art.size} art files, ${flakes.length} flakes)`);
