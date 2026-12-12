const videos = {
  buyer: { title: "Buying a practice, from the asking price to the patient handoff", duration: "0:57" },
  seller: { title: "Selling a practice, from valuation to telling your team", duration: "0:35" },
};

export function TransitionVideo({ audience }: { audience: keyof typeof videos }) {
  const { title, duration } = videos[audience];
  const path = `/videos/practice-${audience}`;

  return (
    <figure className="mx-auto my-8 max-w-xl">
      <video
        className="aspect-video w-full rounded-xl bg-slate-900"
        aria-label={title}
        controls
        playsInline
        preload="none"
        poster={`${path}.webp`}
        src={`${path}.mp4`}
      >
        <track kind="captions" srcLang="en" label="English" src={`${path}.vtt`} />
        <a href={`${path}.mp4`}>Download the video</a>
      </video>
      <figcaption className="mt-3 text-center text-sm leading-relaxed text-slate-700">
        {title} ({duration})
      </figcaption>
    </figure>
  );
}
