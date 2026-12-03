/**
 * Self-hosted Second Edition intro on `/books`. The player uses the 720p MP4,
 * WebP poster, and English VTT captions in `public/videos/`. The 1080p file
 * is kept alongside for archival/download quality but is not a player source.
 */
export const bookTrailer = {
  playbackPath: "/videos/njo-handbook-second-edition-720p.mp4",
  posterPath: "/videos/njo-handbook-second-edition-poster.webp?v=2",
  captionsPath: "/videos/njo-handbook-second-edition.vtt",
  name: "Dental Practice Transition Handbook Second Edition",
  heading: "A personal video from Dr. Njo",
  caption:
    "Dr. Njo introduces the Second Edition, carrying on Hy Smith's work, the Amazon #1 ranking, Dr. Glenn Vo's foreword, and the \"70% of collections\" myth.",
  description:
    "Dr. Michael Njo introduces Dental Practice Transition Handbook Second Edition. He talks about carrying on Hy Smith's work, the Amazon #1 ranking, Dr. Glenn Vo's foreword, and the \"70% of collections\" myth.",
  uploadDate: "2026-12-03",
  duration: "PT2M6S",
} as const;
