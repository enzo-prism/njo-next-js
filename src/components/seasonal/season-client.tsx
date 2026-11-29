"use client";

import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  SEASON_AMBIENT_ATTRIBUTE,
  SEASON_AMBIENT_KEY,
  activeSeason,
  currentSeasonPhase,
  goldFlurryStorageKey,
  heroMomentStorageKey,
  seasonIsOn,
  seasonalMotionAllowed,
} from "@/lib/seasonal";

/*
 * Client pieces of the seasonal layer. They render nothing visible out of
 * season (the CSS keeps `.njo-season-only` hidden) and never animate for
 * reduced-motion or Save-Data visitors. See AGENTS.md "Seasonal layer".
 */

function useFirstSight<T extends Element>(threshold = 0.45) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !seasonIsOn() || !seasonalMotionAllowed()) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, seen] as const;
}

/**
 * Marks its box with `data-play` the first time it is mostly on screen, so
 * one-off seasonal CSS animations run where visitors can actually see them.
 */
export function SeasonPlay({
  children,
  className = "",
}: {
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  const [ref, play] = useFirstSight<HTMLDivElement>();
  return (
    <div ref={ref} className={className} data-play={play ? "true" : undefined} aria-hidden="true">
      {children}
    </div>
  );
}

// Gold flakes drifting down the closing band's side gutters (never over the
// centred headline and buttons).
type FlakeStyle = CSSProperties & Record<`--njo-${string}`, string>;

const FLAKES: readonly FlakeStyle[] = [
  { left: "3%", width: 7, "--njo-d": "4.2s", "--njo-delay": "0s", "--njo-x": "18px" },
  { left: "8%", width: 4, "--njo-d": "3.6s", "--njo-delay": ".5s", "--njo-x": "-12px" },
  { left: "13%", width: 9, "--njo-d": "4.5s", "--njo-delay": ".2s", "--njo-x": "10px" },
  { left: "17%", width: 5, "--njo-d": "3.8s", "--njo-delay": ".8s", "--njo-x": "-16px" },
  { left: "6%", width: 3, "--njo-d": "3.4s", "--njo-delay": "1s", "--njo-x": "8px" },
  { left: "11%", width: 6, "--njo-d": "3.6s", "--njo-delay": "1.1s", "--njo-x": "-6px" },
  { right: "4%", width: 6, "--njo-d": "4.1s", "--njo-delay": ".1s", "--njo-x": "-14px" },
  { right: "9%", width: 9, "--njo-d": "4.1s", "--njo-delay": ".6s", "--njo-x": "12px" },
  { right: "14%", width: 4, "--njo-d": "3.5s", "--njo-delay": ".3s", "--njo-x": "-8px" },
  { right: "18%", width: 7, "--njo-d": "3.8s", "--njo-delay": ".9s", "--njo-x": "16px" },
  { right: "6%", width: 3, "--njo-d": "3.5s", "--njo-delay": "1.2s", "--njo-x": "6px" },
  { right: "12%", width: 5, "--njo-d": "3.7s", "--njo-delay": "1s", "--njo-x": "-12px" },
];

/** A once-per-session drift of gold flakes and foil stars, played when the
 *  closing band first comes into view. */
export function GoldFlurry() {
  const [ref, seen] = useFirstSight<HTMLDivElement>(0.5);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!seen || !activeSeason) return;
    const key = goldFlurryStorageKey(activeSeason);
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Blocked storage: play anyway, it is a one-off on this page view.
    }
    setPlay(true);
  }, [seen]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="njo-season-only njo-flurry pointer-events-none absolute inset-0 overflow-hidden"
    >
      {play
        ? FLAKES.map((style, index) => <span key={index} className="njo-flake" style={style} />)
        : null}
    </div>
  );
}

// ------------------------------------------------------------------ Premium pass

/**
 * Small foil-star toggle beside the hero greeting that pauses every looping
 * decoration (star twinkle, drifting gold dust, foil sheen, lights). Loops
 * are keyed off <html data-njo-ambient="on">, which only this control sets,
 * so nothing loops before it works or for calm visitors (reduced motion,
 * Save-Data), who never see it. The choice persists in localStorage.
 */
export function AmbientToggle() {
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  const apply = useCallback((nextPaused: boolean) => {
    const root = document.documentElement;
    if (nextPaused) root.removeAttribute(SEASON_AMBIENT_ATTRIBUTE);
    else root.setAttribute(SEASON_AMBIENT_ATTRIBUTE, "on");
  }, []);

  useEffect(() => {
    if (!seasonIsOn() || !seasonalMotionAllowed()) return;
    let stored = false;
    try {
      stored = window.localStorage.getItem(SEASON_AMBIENT_KEY) === "paused";
    } catch {
      // Blocked storage: default to playing, the button still works this visit.
    }
    setPaused(stored);
    apply(stored);
    setReady(true);
    return () => document.documentElement.removeAttribute(SEASON_AMBIENT_ATTRIBUTE);
  }, [apply]);

  const toggle = () => {
    // Read the live state, not a render-time closure, so quick double clicks agree.
    const next = document.documentElement.getAttribute(SEASON_AMBIENT_ATTRIBUTE) === "on";
    setPaused(next);
    apply(next);
    try {
      if (next) window.localStorage.setItem(SEASON_AMBIENT_KEY, "paused");
      else window.localStorage.removeItem(SEASON_AMBIENT_KEY);
    } catch {
      // Storage unavailable: the choice holds for this page view.
    }
  };

  return (
    <button
      type="button"
      className="njo-season-only njo-ambient-toggle"
      data-ready={ready ? "true" : undefined}
      aria-pressed={paused}
      aria-label="Pause holiday animations"
      title={paused ? "Play holiday animations" : "Pause holiday animations"}
      onClick={toggle}
      tabIndex={ready ? 0 : -1}
    >
      <span aria-hidden="true" className="njo-ambient-icon" />
    </button>
  );
}

/** Replays a one-off CSS reaction (`data-tap`) on tap or click; decorations only. */
function useTapReaction<T extends HTMLElement>(durationMs: number) {
  const ref = useRef<T>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onTap = useCallback(() => {
    const node = ref.current;
    if (!node || !seasonalMotionAllowed()) return;
    window.clearTimeout(timer.current);
    node.removeAttribute("data-tap");
    // Force a style flush so the reaction restarts on repeated taps.
    void node.offsetWidth;
    node.setAttribute("data-tap", "true");
    timer.current = window.setTimeout(() => node.removeAttribute("data-tap"), durationMs);
  }, [durationMs]);
  return { ref, onTap };
}

/** The once-per-session hero moment for the Eve (Sirius ignites, a meteor
 *  crosses) and New Year (gold confetti) phases. */
function useHeroMoment<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !activeSeason || !seasonIsOn() || !seasonalMotionAllowed()) return;
    const phase = currentSeasonPhase();
    if (phase === "advent") return;
    // Only the visible copy of the map (desktop or compact) plays it.
    if (node.offsetParent === null) return;
    const key = heroMomentStorageKey(activeSeason, phase);
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Blocked storage: play it on this page view.
    }
    node.setAttribute("data-moment", phase);
  }, []);
  return ref;
}

type Star = { readonly x: number; readonly y: number; readonly m: number };
type StarStyle = CSSProperties & Record<`--njo-${string}`, string | number>;

// Positions (% of the chart) match public/seasonal/christmas-2026/starmap.svg:
// Sirius, Orion (Betelgeuse, Bellatrix, Meissa, the belt, Saiph, Rigel),
// Aldebaran and the Pleiades on the December evening sky.
const WIDE_STARS: readonly Star[] = [
  { x: 10.65, y: 53.68, m: 1 },
  { x: 42.48, y: 12.94, m: 0.62 },
  { x: 48.9, y: 34.79, m: 0.46 },
  { x: 49.4, y: 17.91, m: 0.3 },
  { x: 41.8, y: 50.31, m: 0.38 },
  { x: 40.05, y: 50.37, m: 0.42 },
  { x: 38.34, y: 49.74, m: 0.4 },
  { x: 30.33, y: 68.4, m: 0.38 },
  { x: 39.59, y: 84.71, m: 0.64 },
  { x: 69.13, y: 35.15, m: 0.56 },
  { x: 86.75, y: 42.21, m: 0.3 },
  { x: 85.57, y: 39.92, m: 0.22 },
  { x: 88.4, y: 46.38, m: 0.22 },
  { x: 88.35, y: 42.82, m: 0.2 },
  { x: 87.15, y: 45.29, m: 0.18 },
  { x: 88.96, y: 43.08, m: 0.18 },
];

// starmap-compact.svg: Sirius and Orion only, re-staged for the phone corner.
const COMPACT_STARS: readonly Star[] = [
  { x: 21.22, y: 90, m: 1 },
  { x: 58.63, y: 16.01, m: 0.62 },
  { x: 75.95, y: 22.99, m: 0.46 },
  { x: 71.25, y: 10, m: 0.3 },
  { x: 69.69, y: 44.18, m: 0.38 },
  { x: 66.93, y: 46.67, m: 0.42 },
  { x: 64, y: 48.59, m: 0.4 },
  { x: 57.32, y: 73.33, m: 0.38 },
  { x: 77.35, y: 72.32, m: 0.64 },
];

// Gold dust in three depths: far (tiny, slow, faint), mid, near (soft sprite).
const WIDE_DUST: readonly StarStyle[] = [
  { left: "6%", top: "18%", "--njo-s": "2px", "--njo-d": "15s", "--njo-delay": "-2s", "--njo-o": 0.4 },
  { left: "22%", top: "8%", "--njo-s": "2px", "--njo-d": "17s", "--njo-delay": "-9s", "--njo-o": 0.35 },
  { left: "57%", top: "62%", "--njo-s": "2px", "--njo-d": "16s", "--njo-delay": "-5s", "--njo-o": 0.4 },
  { left: "74%", top: "12%", "--njo-s": "2px", "--njo-d": "18s", "--njo-delay": "-12s", "--njo-o": 0.35 },
  { left: "93%", top: "70%", "--njo-s": "2px", "--njo-d": "15s", "--njo-delay": "-7s", "--njo-o": 0.4 },
  { left: "33%", top: "88%", "--njo-s": "2px", "--njo-d": "16s", "--njo-delay": "-3s", "--njo-o": 0.35 },
  { left: "15%", top: "78%", "--njo-s": "3.5px", "--njo-d": "11s", "--njo-delay": "-4s", "--njo-o": 0.6 },
  { left: "52%", top: "6%", "--njo-s": "3.5px", "--njo-d": "12s", "--njo-delay": "-8s", "--njo-o": 0.55 },
  { left: "63%", top: "84%", "--njo-s": "3.5px", "--njo-d": "10s", "--njo-delay": "-1s", "--njo-o": 0.6 },
  { left: "80%", top: "24%", "--njo-s": "3.5px", "--njo-d": "12s", "--njo-delay": "-6s", "--njo-o": 0.55 },
  { left: "97%", top: "30%", "--njo-s": "3.5px", "--njo-d": "11s", "--njo-delay": "-10s", "--njo-o": 0.5 },
  { left: "26%", top: "30%", "--njo-s": "9px", "--njo-d": "8s", "--njo-delay": "-3s", "--njo-o": 0.7 },
  { left: "60%", top: "38%", "--njo-s": "11px", "--njo-d": "9s", "--njo-delay": "-6s", "--njo-o": 0.65 },
  { left: "90%", top: "6%", "--njo-s": "8px", "--njo-d": "8.5s", "--njo-delay": "-1.5s", "--njo-o": 0.7 },
];

const COMPACT_DUST: readonly StarStyle[] = [
  { left: "12%", top: "20%", "--njo-s": "2px", "--njo-d": "15s", "--njo-delay": "-3s", "--njo-o": 0.4 },
  { left: "86%", top: "58%", "--njo-s": "2px", "--njo-d": "16s", "--njo-delay": "-9s", "--njo-o": 0.4 },
  { left: "40%", top: "8%", "--njo-s": "3.5px", "--njo-d": "11s", "--njo-delay": "-2s", "--njo-o": 0.55 },
  { left: "78%", top: "88%", "--njo-s": "3.5px", "--njo-d": "12s", "--njo-delay": "-7s", "--njo-o": 0.55 },
  { left: "18%", top: "52%", "--njo-s": "8px", "--njo-d": "8.5s", "--njo-delay": "-4s", "--njo-o": 0.65 },
];

// New Year: foil confetti that flutters down once (each piece ends by 4.7s).
const CONFETTI: readonly StarStyle[] = [
  { left: "6%", "--njo-d": "3.3s", "--njo-delay": "1.1s", "--njo-x": "14px", "--njo-r": "300deg" },
  { left: "15%", "--njo-d": "3.3s", "--njo-delay": "1.4s", "--njo-x": "-10px", "--njo-r": "-260deg" },
  { left: "25%", "--njo-d": "3.2s", "--njo-delay": "1.3s", "--njo-x": "12px", "--njo-r": "240deg" },
  { left: "35%", "--njo-d": "3.3s", "--njo-delay": "1.4s", "--njo-x": "-14px", "--njo-r": "-320deg" },
  { left: "46%", "--njo-d": "3.3s", "--njo-delay": "1.2s", "--njo-x": "10px", "--njo-r": "280deg" },
  { left: "57%", "--njo-d": "3.3s", "--njo-delay": "1.4s", "--njo-x": "-12px", "--njo-r": "-240deg" },
  { left: "67%", "--njo-d": "3.3s", "--njo-delay": "1.4s", "--njo-x": "14px", "--njo-r": "300deg" },
  { left: "77%", "--njo-d": "3.2s", "--njo-delay": "1.5s", "--njo-x": "-8px", "--njo-r": "-280deg" },
  { left: "86%", "--njo-d": "3.3s", "--njo-delay": "1.3s", "--njo-x": "10px", "--njo-r": "260deg" },
  { left: "95%", "--njo-d": "3.1s", "--njo-delay": "1.6s", "--njo-x": "-12px", "--njo-r": "-300deg" },
];

/**
 * A gold star chart of the December sky (Orion, Sirius, Aldebaran, the
 * Pleiades) whose stars twinkle and whose gold dust drifts while the
 * decorations play. Tap it and the stars flare outward from your touch.
 * `wide` hangs above the hero photo on desktop; `compact` is re-staged for
 * the phone and tablet hero corner.
 */
export function StarMap({ variant }: { readonly variant: "wide" | "compact" }) {
  const stars = variant === "wide" ? WIDE_STARS : COMPACT_STARS;
  const dust = variant === "wide" ? WIDE_DUST : COMPACT_DUST;
  const momentRef = useHeroMoment<HTMLDivElement>();
  const { ref, onTap } = useTapReaction<HTMLSpanElement>(1800);
  const starsRef = useRef<HTMLSpanElement>(null);

  const flare = (event: ReactMouseEvent<HTMLSpanElement>) => {
    const box = starsRef.current?.getBoundingClientRect();
    if (box && box.width > 0) {
      const px = ((event.clientX - box.left) / box.width) * 100;
      const py = ((event.clientY - box.top) / box.height) * 100;
      starsRef.current?.querySelectorAll<HTMLElement>(".njo-star").forEach((node, index) => {
        const star = stars[index];
        if (!star) return;
        const distance = Math.hypot((star.x - px) * (box.width / 100), (star.y - py) * (box.height / 100));
        node.style.setProperty("--njo-rd", `${Math.min(distance / 900, 0.6).toFixed(2)}s`);
      });
    }
    onTap();
  };

  return (
    <div ref={momentRef} aria-hidden="true" className={`njo-starmap njo-starmap-${variant}`}>
      <span ref={ref} className="njo-starmap-tap" onClick={flare}>
        <span className="njo-starmap-chart" />
        <span ref={starsRef} className="njo-starmap-stars">
          {stars.map((star, index) => (
            <span
              key={index}
              className="njo-star"
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                "--njo-m": star.m,
                "--njo-tw": `${(2.6 + ((index * 7) % 5) * 0.55).toFixed(2)}s`,
                "--njo-twd": `${(-((index * 13) % 7) * 0.45).toFixed(2)}s`,
              } as StarStyle}
            />
          ))}
          <span className="njo-eve-burst" style={{ left: `${stars[0]!.x}%`, top: `${stars[0]!.y}%` }} />
          <span className="njo-meteor" />
        </span>
        <span className="njo-dust">
          {dust.map((style, index) => (
            <span key={index} className="njo-mote" style={style} />
          ))}
        </span>
      </span>
      <span className="njo-confetti">
        {CONFETTI.map((style, index) => (
          <span key={index} className="njo-confetto" style={style} />
        ))}
      </span>
    </div>
  );
}

/**
 * The hero seal: a gold-and-navy-enamel medallion lit from within, set in an
 * evergreen wreath with a foil bow. Tap or click it and it turns like a coin
 * catching the light. Its reveal waits for the consent banner (see
 * SEASON_HOLD_ATTRIBUTE).
 */
export function Medallion() {
  const { ref, onTap } = useTapReaction<HTMLSpanElement>(1700);
  return (
    <span ref={ref} className="njo-medal" onClick={onTap}>
      <span className="njo-medal-shadow" />
      <span className="njo-medal-glow" />
      <span className="njo-medal-body">
        <span className="njo-art njo-art-medallion njo-medal-art" />
        <span className="njo-medal-sheen" />
        <span className="njo-art njo-art-star njo-medal-glint" />
      </span>
      <span className="njo-art njo-art-bow njo-bow" />
    </span>
  );
}

/** Evergreen laurel and foil ring around Dr. Njo's headshot; a tap makes
 *  its crowning star spin and the ring glint. */
export function AvatarLaurel() {
  const { ref, onTap } = useTapReaction<HTMLSpanElement>(1300);
  return (
    <span ref={ref} aria-hidden="true" className="njo-season-only njo-laurel" onClick={onTap}>
      <span className="njo-art njo-art-laurel njo-laurel-art" />
      <span className="njo-laurel-glint" />
    </span>
  );
}
