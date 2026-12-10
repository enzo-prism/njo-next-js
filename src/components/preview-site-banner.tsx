import { isPreviewSite, PRODUCTION_SITE_URL } from "@/config/site";

export function PreviewSiteBanner() {
  if (!isPreviewSite) {
    return null;
  }

  return (
    <a
      href={PRODUCTION_SITE_URL}
      data-njo-preview-banner="1"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] z-30 max-w-[min(16.5rem,calc(100vw-1.5rem))] rounded-full border border-white/15 bg-primary/95 px-3 py-1.5 text-xs font-medium leading-snug text-primary-foreground shadow-md backdrop-blur-sm"
    >
      Preview site, not live
    </a>
  );
}
