"use client";

import { useEffect, useState } from "react";
import { BOOKING_URL, DSO_PRICING_BOOKING_URL, PRODUCTION_SITE_URL } from "@/config/site";

function bookingPaths(): string[] {
  return [BOOKING_URL, DSO_PRICING_BOOKING_URL].map((url) => {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  });
}

function isBookingHref(href: string): boolean {
  try {
    const resolved = new URL(href, window.location.href);
    return bookingPaths().includes(`${resolved.origin}${resolved.pathname}`);
  } catch {
    return false;
  }
}

function isPreviewBookingControl(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("[data-njo-preview-booking]"));
}

export function PreviewLeadGuard() {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    const blockBookingNavigation = (event: Event) => {
      const target = event.target;
      if (isPreviewBookingControl(target)) {
        event.preventDefault();
        setNotice(true);
        return;
      }

      if (!(target instanceof Element)) {
        return;
      }

      const href = target.closest("a")?.getAttribute("href");
      if (!href || !isBookingHref(href)) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setNotice(true);
    };

    document.addEventListener("click", blockBookingNavigation, true);
    document.addEventListener("auxclick", blockBookingNavigation, true);
    return () => {
      document.removeEventListener("click", blockBookingNavigation, true);
      document.removeEventListener("auxclick", blockBookingNavigation, true);
    };
  }, []);

  if (!notice) {
    return null;
  }

  return (
    <p
      role="status"
      className="fixed bottom-[max(3.25rem,calc(env(safe-area-inset-bottom)+2.5rem))] left-[max(0.75rem,env(safe-area-inset-left))] z-30 max-w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border border-border bg-background px-3 py-2 text-xs leading-relaxed text-muted-foreground shadow-md"
    >
      Preview site: booking isn&apos;t sent.{" "}
      <a href={PRODUCTION_SITE_URL} className="font-medium text-foreground underline underline-offset-2">
        Open the live site
      </a>
    </p>
  );
}
