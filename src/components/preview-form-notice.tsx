import { isPreviewSite } from "@/config/site";
import { PREVIEW_FORM_NOTICE } from "@/lib/preview-leads";
import { cn } from "@/lib/utils";

export function PreviewFormNotice({ className }: { className?: string }) {
  if (!isPreviewSite) {
    return null;
  }

  return (
    <p data-njo-preview-forms="1" role="note" className={cn("text-sm text-muted-foreground", className)}>
      {PREVIEW_FORM_NOTICE}
    </p>
  );
}
