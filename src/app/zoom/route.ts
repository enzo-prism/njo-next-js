import { isPreviewSite } from "@/config/site";

export const dynamic = "force-dynamic";

// Keep the room out of previews, static assets and query strings. Zoom handles passcodes.
export function GET() {
  const room = process.env.ZOOM_MEETING_ID?.trim() ?? "";
  const useRoom = !isPreviewSite && process.env.VERCEL_ENV === "production" && /^\d{9,11}$/.test(room);

  return new Response(null, {
    status: 307,
    headers: {
      Location: useRoom ? `https://us02web.zoom.us/j/${room}` : "https://zoom.us/join",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
