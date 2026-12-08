import { cn } from "@/lib/utils";

/**
 * Amazon rank for the Second Edition (B0HRL1C1LZ) is time-varying. Re-checked
 * Dec 7, 2026 ~8:57 AM PST: #7 in Dentistry (Kindle Store), not #1. It reached
 * #1 Best Seller in Dentistry shortly after launch (verified Nov 18, 2026), so
 * the badge stays in the past tense. check:media enforces the wording and
 * whitespace-nowrap so it never wraps over the cover.
 */
export const BEST_SELLER_BADGE_LABEL = "Reached #1 in Dentistry";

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
