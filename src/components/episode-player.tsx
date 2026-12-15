"use client";

import Image from "next/image";
import { Play } from "lucide-react";
import { useState } from "react";

type EpisodePlayerProps = {
  videoId: string;
  title: string;
  poster: string;
  alt: string;
};

// Transfer focus once when the player replaces its trigger.
function focusPlayer(frame: HTMLIFrameElement | null) {
  frame?.focus({ preventScroll: true });
}

// Keep the supplied artwork visible and avoid contacting YouTube until play.
export function EpisodePlayer({ videoId, title, poster, alt }: EpisodePlayerProps) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        ref={focusPlayer}
        className="block aspect-video w-full focus:outline focus:outline-4 focus:-outline-offset-4 focus:outline-blue-500"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      className="group relative block aspect-video w-full cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-blue-600"
      aria-label={`Play ${title}`}
      onClick={() => setPlaying(true)}
    >
      <Image
        src={poster}
        alt={alt}
        width={1280}
        height={720}
        sizes="(max-width: 896px) 100vw, 896px"
        className="block h-auto w-full"
        priority
      />
      <span className="absolute bottom-[8%] left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full bg-slate-950/90 text-white shadow-lg ring-2 ring-white transition-colors group-hover:bg-blue-800 sm:size-16">
        <Play className="size-5 fill-current sm:size-7" aria-hidden="true" />
      </span>
    </button>
  );
}
