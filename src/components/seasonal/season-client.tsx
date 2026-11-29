"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import {
  activeSeason,
  goldFlurryStorageKey,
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
