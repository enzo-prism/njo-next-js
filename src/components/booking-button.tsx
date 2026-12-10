import { CalendarCheck } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { BOOKING_URL, isPreviewSite } from "@/config/site";

type BookingButtonProps = {
  href?: string;
  label?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
  showIcon?: boolean;
};

export function BookingButton({
  href = BOOKING_URL,
  label = "Book a call",
  variant = "default",
  size,
  className,
  showIcon = true,
}: BookingButtonProps) {
  const labelNode = (
    <>
      {showIcon ? <CalendarCheck className="h-4 w-4" /> : null}
      {label}
    </>
  );

  if (isPreviewSite) {
    return (
      <Button type="button" variant={variant} size={size} className={className} data-njo-preview-booking="1">
        {labelNode}
      </Button>
    );
  }

  return (
    <Button asChild variant={variant} size={size} className={className}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-analytics-event="booking_click"
        data-analytics-label={label}
      >
        {labelNode}
      </a>
    </Button>
  );
}
