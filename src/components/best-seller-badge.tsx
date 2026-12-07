import { cn } from "@/lib/utils";

/** Verified Nov 18, 2026 on Amazon. Say "reached", not "is", in body copy. */
export const BEST_SELLER_BADGE_LABEL = "#1 Best Seller in Dentistry";

/**
 * Gold ribbon laid over a Second Edition cover. The parent must be
 * `relative`. Text-only (no Amazon logo) so it carries no third-party marks.
 */
export function BestSellerBadge({ className }: { className?: string }) {
  return (
    <span
      data-best-seller-badge=""
      className={cn(
        "pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-gradient-to-r from-amber-400 to-yellow-300 px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-wide text-slate-900 shadow-md sm:text-xs",
        className,
      )}
    >
      <span aria-hidden="true">★</span>
      {BEST_SELLER_BADGE_LABEL}
    </span>
  );
}
