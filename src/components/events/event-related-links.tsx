import type { EventProgram } from "@/data/events";

export function EventRelatedLinks({ links }: { links: EventProgram["relatedLinks"] }) {
  if (!links?.length) return null;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {links.map(({ href, label }) => (
        <a key={href} href={href} className="font-medium text-brand underline underline-offset-4">{label}</a>
      ))}
    </div>
  );
}
