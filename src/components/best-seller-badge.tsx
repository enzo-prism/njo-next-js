import { SECOND_EDITION } from "@/data/books";
import { cn } from "@/lib/utils";

/**
 * Amazon rank for the Second Edition (B0HRL1C1LZ) is time-varying. Re-checked
 * Dec 7, 2026 ~8:57 AM PST: #7 in Dentistry (Kindle Store), not #1. It reached
 * #1 Best Seller in Dentistry shortly after launch (verified Nov 18, 2026), so
 * the cover ribbon stays in the past tense. check:media enforces the wording and
 * whitespace-nowrap so it never wraps over the cover.
 */
export const BEST_SELLER_BADGE_LABEL = "Reached #1 in Dentistry";

/** Linked hero badge copy. Keep the verified milestone wording. */
export const BEST_SELLER_HERO_LABEL = "#1 Best Seller in Dentistry";

/**
 * Gold ribbon laid over a Second Edition cover. The parent must be
 * `relative`. Text-only (no Amazon logo) so it carries no third-party marks.
 */
export function BestSellerBadge({ className }: { className?: string }) {
  return (
    <span
      data-best-seller-badge=""
      className={cn(
        "pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 to-yellow-300 px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide whitespace-nowrap text-slate-900 shadow-md sm:text-[11px]",
        className,
      )}
    >
      <span aria-hidden="true">★</span>
      {BEST_SELLER_BADGE_LABEL}
    </span>
  );
}

/**
 * Clickable #1 Best Seller badge for titles (books hero, home book feature,
 * About news). Links to the verified Second Edition Kindle listing.
 */
export function BestSellerHeroBadge({ className }: { className?: string }) {
  return (
    <a
      href={SECOND_EDITION.kindleUrl}
      target="_blank"
      rel="noopener noreferrer"
      data-best-seller-hero-badge=""
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400 bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1.5 text-xs font-bold uppercase leading-none tracking-wide text-slate-900 shadow-md whitespace-nowrap hover:from-amber-300 hover:to-yellow-200",
        className,
      )}
    >
      <span aria-hidden="true">★</span>
      {BEST_SELLER_HERO_LABEL}
      <span className="sr-only"> on Amazon (opens in a new tab)</span>
    </a>
  );
}
