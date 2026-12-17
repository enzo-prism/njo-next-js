export function ReinventionFilm() {
  return (
    <video
      controls
      playsInline
      preload="none"
      width={1600}
      height={900}
      aria-label="Reinvention, narrated by Dr. Michael Njo"
      className="aspect-video w-full rounded-2xl bg-slate-950"
      poster="/media/stories/reinvention.webp"
      src="/media/stories/reinvention.mp4"
    >
      <track kind="captions" src="/media/stories/reinvention.vtt" srcLang="en" label="English" default />
      <a href="/media/stories/reinvention.mp4">Watch Reinvention</a>
    </video>
  );
}
