"use client";

import { Button } from "@/components/ui/button";
import { OPEN_ANALYTICS_CHOICES_EVENT } from "@/lib/analytics-events";

export function PrivacyChoicesButton() {
  return (
    <Button
      type="button"
      variant="link"
      size="sm"
      className="h-auto min-h-11 p-0 text-xs text-slate-300 hover:text-white"
      onClick={() => window.dispatchEvent(new Event(OPEN_ANALYTICS_CHOICES_EVENT))}
    >
      Privacy choices
    </Button>
  );
}
