/**
 * Self-hosted Second Edition intro on `/books`. The player uses the 720p MP4,
 * WebP poster, and English VTT captions in `public/videos/`. Both edition covers
 * appear during Dr. Njo’s introduction. The retired 31-second trailer (and its
 * "right time to buy" poster) must stay gone.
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
  // First production release of the two-cover intro (9e63718), December 7 Pacific.
  uploadDate: "2026-12-08T04:33:04Z",
  duration: "PT2M6S",
} as const;
