/**
 * Self-hosted Second Edition intro on `/books`. The player uses the 720p MP4,
 * WebP poster, and English VTT captions in `public/videos/`. The 1080p file
 * is kept alongside for archival/download quality but is not a player source.
 */
export const bookTrailer = {
  playbackPath: "/videos/njo-handbook-second-edition-720p.mp4",
  posterPath: "/videos/njo-handbook-second-edition-poster.webp?v=2",
  captionsPath: "/videos/njo-handbook-second-edition.vtt",
  name: "Dental Practice Transitions Handbook Second Edition",
  heading: "A personal video from Dr. Njo",
  caption:
    "Dr. Njo introduces the Second Edition, carrying on Hy Smith's work, the Amazon #1 ranking, Dr. Glenn Vo's foreword, and the \"70% of collections\" myth.",
  description:
    "Dr. Michael Njo introduces Dental Practice Transitions Handbook Second Edition. He talks about carrying on Hy Smith's work, the Amazon #1 ranking, Dr. Glenn Vo's foreword, and the \"70% of collections\" myth.",
  uploadDate: "2026-12-03",
  duration: "PT2M6S",
} as const;

/**
 * The original 31-second book trailer (Nov 20, 2026), kept as a second,
 * smaller player under Dr. Njo's personal video. Poster is the Second Edition
 * front cover on navy, per Dr. Njo's Dec 3 request. Keep the MP4
 * byte-identical to the supplied 1920x1080 file; do not re-encode it.
 */
export const shortBookTrailer = {
  playbackPath: "/videos/dental-practice-transitions-handbook-trailer.mp4",
  posterPath: "/videos/dental-practice-transitions-handbook-trailer-cover-poster.webp",
  heading: "Watch the book trailer",
  name: "Dental Practice Transitions Handbook book trailer",
  duration: "PT31S",
} as const;
