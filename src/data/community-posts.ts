import { communityStories } from "./community-stories";
import type { PhotoMoment } from "@/components/PhotoStory";
export type CommunityPostImage = {
  src: string;
  fallbackSrc?: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

export type CommunityPost = {
  showNewsSummary?: boolean;
  slug: string;
  title: string;
  description: string;
  category?: string;
  publishedAt: string;
  image?: CommunityPostImage;
  heroImageLabel?: string;
  images?: CommunityPostImage[];
  imageLayout?: "stacked-hero";
  socialImage?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    cacheVersion?: string;
  };
  moments?: PhotoMoment[];
  youtubeId?: string;
  embedUrl?: string;
  embedTitle?: string;
  link?: {
    href: string;
    label: string;
  };
  links?: {
    href: string;
    label: string;
  }[];
  body: string[];
  archives?: CommunityPostArchive[];
};

export type CommunityPostArchive = {
  publishedAt: string;
  title: string;
  image?: CommunityPostImage;
  body: string[];
  links?: {
    href: string;
    label: string;
  }[];
};

export function getCommunityPostLinks(post: CommunityPost) {
  return post.links ?? (post.link ? [post.link] : []);
}

export function getCommunityPostArchiveLinks(archive: CommunityPostArchive) {
  return archive.links ?? [];
}

export function getCommunityPostUpdatedAt(post: CommunityPost) {
  return [post.publishedAt, ...(post.archives?.map((archive) => archive.publishedAt) ?? [])].reduce(
    (latest, date) => (date > latest ? date : latest),
  );
}

export function getCommunityPostCategory(post: CommunityPost) {
  return post.category ?? "Community";
}

const bestsellerCloseUp: CommunityPostImage = {
  src: "/media/handbook-bestseller-circled-close-up.jpg",
  width: 420,
  height: 80,
  alt: "Amazon’s #1 Best Seller badge circled in red, followed by the category “in Dentistry.”",
  caption: "The Second Edition reached #1 Best Seller in Dentistry on Amazon.",
};

const nextLevelCeoEpisodeLink = {
  href: "https://cast.insidesuccesstv.com/michael-njo",
  label: "Episode page on Inside Success TV",
};

const nextLevelCeoPressReleaseLink = {
  href: "https://www.courier-journal.com/press-release/story/262437/dr-michael-njo-featured-on-next-level-ceo-tv/",
  label: "Press release in the Courier-Journal",
};

export const communityPosts: CommunityPost[] = [
  {
    slug: "happy-new-year-2027",
    showNewsSummary: true,
    title: "Happy New Year 2027",
    description: "A New Year greeting from Dr. Michael Njo to clients, colleagues, friends and their families.",
    category: "Holidays and Personal",
    publishedAt: "2027-01-01",
    image: {
      src: "/media/happy-new-year-2027.jpg",
      width: 1254,
      height: 1254,
      alt: "Happy New Year 2027. Gold fireworks and the Golden Gate Bridge against a navy sky. Wishing you good health, happiness, and time for what matters most. Practice Transitions Institute™ and Dental Strategies™.",
      caption: "A New Year greeting from Dr. Michael Njo.",
    },
    links: [
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02cNeLRpcMj2knmpBsgZTq4E8ED74GQ7rckcR7Dkvy7QnA1g9p1k56ykygv4NLFGbsl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/p/DhqoWHnhRcw/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7544803077573488641/",
        label: "LinkedIn",
      },
    ],
    body: [
      "Happy New Year 2027! 🥂",
      "As we close another chapter and welcome a new year, I find myself reflecting on the relationships, experiences, opportunities and lessons that have made this past year so meaningful.",
      "To our clients, colleagues, friends and their families, thank you for allowing us to be a part of your personal and professional journeys. Your friendship and trust mean more to me than you know.",
      "As you establish your goals for 2027, I encourage you to give as much thought to your personal aspirations as you do to your professional ones. Make time for your family, nurture your friendships, prioritize your health and create memories along the way.",
      "As I have shared with so many of you over the years, “Retire as you go.” Don't wait until retirement to enjoy the life you are working so hard to build.",
      "May 2027 bring you and your loved ones an abundance of blessings, good health, happiness, prosperity and fulfillment.",
      "Here's to another wonderful year together!",
      "With gratitude and warmest wishes,",
      "Michael A. Njo, DDS",
      "Practice Transitions Institute™",
      "Dental Strategies™",
    ],
  },
  {
    slug: "mouthpiece-life-cycles-article",
    showNewsSummary: true,
    title: "Mouthpiece Life Cycles Article — The Life Cycles of a Dentist: Are You Preparing for What Comes Next?",
    description:
      'My article, "The Life Cycles of a Dentist: Are You Preparing for What Comes Next?", is in the Fall 2026 issue of Mouthpiece from The Peninsula Dental Society.',
    category: "Writing",
    publishedAt: "2026-12-31",
    imageLayout: "stacked-hero",
    image: {
      src: "/media/mouthpiece-life-cycles-article.webp",
      width: 1700,
      height: 2200,
      alt: "Page 41 of Mouthpiece, Fall 2026: Dr. Michael Njo’s article “The Life Cycles of a Dentist: Are You Preparing for What Comes Next?”",
      caption: "The Life Cycles of a Dentist, Mouthpiece, Fall 2026, page 41.",
    },
    images: [
      {
        src: "/media/mouthpiece-life-cycles-article.webp",
        width: 1700,
        height: 2200,
        alt: "Page 41 of Mouthpiece, Fall 2026: Dr. Michael Njo’s article “The Life Cycles of a Dentist: Are You Preparing for What Comes Next?”",
        caption: "The Life Cycles of a Dentist, Mouthpiece, Fall 2026, page 41.",
      },
      {
        src: "/media/mouthpiece-life-cycles-article-square-instagram.webp",
        width: 1080,
        height: 1080,
        alt: "Instagram graphic of Dr. Michael Njo’s Mouthpiece article, “The Life Cycles of a Dentist: Are You Preparing for What Comes Next?”",
        caption: "Instagram graphic for the Mouthpiece life-cycles article.",
      },
    ],
    links: [
      {
        href: "https://www.facebook.com/photo/?fbid=122161668717179596",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DhoDy31uNC5/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7544441110463631360/",
        label: "LinkedIn",
      },
    ],
    body: [
      'My article, "The Life Cycles of a Dentist: Are You Preparing for What Comes Next?", is in the Fall 2026 issue of Mouthpiece from The Peninsula Dental Society.',
      "A dental career isn't one straight line. It moves through eight life cycles: Formation, Launch, the Ownership Decision, Growth, Peak Performance, Conversion, Exit, and Renewal. Each stage should prepare you for the one that follows.",
      "A transition isn't one transaction at the end of a career. It's the result of hundreds, if not thousands, of decisions made along the way. The question isn't whether your career looks traditional. It's whether today's decisions are building the life, and the options, you'll want tomorrow.",
      "As we head into a new year, give your career an annual checkup. What comes next for you?",
    ],
  },
  {
    slug: "dental-entrepreneur-fest-2027-kickoff",
    showNewsSummary: true,
    title: "Dental Entrepreneur Fest 2027 — Kick Off 2027 in Orlando",
    description: "Looking for a strong way to kick off 2027? Join me on Saturday, January 16 at Dental Entrepreneur Fest 2027 at the Renaissance Orlando at SeaWorld.",
    publishedAt: "2026-12-29",
    image: {
      src: "/media/dental-entrepreneur-fest-2027-panelist.webp",
      width: 1254,
      height: 1254,
      alt: "Dr. Michael Njo, DDS, on the Dental Entrepreneur Fest 2027 panelist flyer with a QR code for the January 16–17 event in Orlando.",
      caption: "Dr. Michael Njo joins the January 16 panel at Dental Entrepreneur Fest 2027.",
    },
    links: [
      {
        href: "https://dentalentrepreneurfest.com/",
        label: "View the festival program and registration",
      },
      {
        href: "https://www.facebook.com/photo/?fbid=122161460715179596",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/Dhi6iP6Bbsz/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:share:7543716609631350785/",
        label: "LinkedIn",
      },
    ],
    body: [
      "Looking for a strong way to kick off 2027? Join me on Saturday, January 16 at Dental Entrepreneur Fest 2027 at the Renaissance Orlando at SeaWorld.",
      "I'm excited to be on the panel alongside fellow practice owners, coaches, consultants, speakers, and industry builders. Whether you're growing a practice, building a dental business, or exploring what's next in your career, it's a great room to exchange ideas, ask real questions, and discover new collaborations.",
      "Check out DentalEntrepreneurFest.com or scan the QR code on the graphic to grab your spot—hope to see you in Orlando!",
    ],
  },
  {
    slug: "merry-christmas-2026",
    showNewsSummary: true,
    title: "Merry Christmas 2026",
    description: "A note of thanks from Dr. Michael Njo to clients, colleagues, friends and their families.",
    category: "Holidays and Personal",
    publishedAt: "2026-12-25",
    image: {
      src: "/media/merry-christmas-2026.webp",
      width: 1254,
      height: 1254,
      alt: "A Christmas tree and a cabin in the snow. Merry Christmas! Wishing you peace, joy, and time with the people you love. Practice Transitions Institute™ and Dental Strategies™.",
      caption: "A Christmas greeting from Dr. Michael Njo.",
    },
    links: [
      { label: "Facebook", href: "https://www.facebook.com/photo/?fbid=122161059249179596&set=a.122119981017179596" },
      { label: "Instagram", href: "https://www.instagram.com/njodentalstrategies/p/DhYmGDKv5kt/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/feed/update/urn:li:activity:7542266577489084416/" },
    ],
    body: [
      "Merry Christmas! 🎄",
      "As we celebrate this Christmas season, I am reminded of how blessed I am to have so many wonderful people in my life.",
      "To our clients, colleagues, friends and their families, thank you for your friendship, trust and continued support throughout the year.",
      "Whatever your traditions may be, may this holiday season bring you peace, joy, good health and meaningful time with those you love.",
      "After all, the greatest gift we can give one another is our time.",
      "With gratitude,",
      "Michael A. Njo, DDS",
      "Practice Transitions Institute™",
      "Dental Strategies™",
    ],
  },
  {
    slug: "testimonial-justus-williams-dec-24",
    showNewsSummary: true,
    title: "Testimonial – Justus Williams",
    description: "Grateful for kind words like these from Justus Williams, who bought his first practice.",
    category: "Testimonials",
    publishedAt: "2026-12-24",
    image: {
      src: "/media/testimonial-justus-williams-dec-24.webp",
      width: 1080,
      height: 1080,
      alt: "Client Story testimonial card with Justus Williams, Practice Buyer: “Michael has made this such a smooth process for me.” Dental Strategies | Practice Transitions Institute.",
      caption: "Testimonial from Justus Williams, Practice Buyer.",
    },
    links: [
      {
        href: "https://practicetransitionsinstitute.com/testimonials",
        label: "https://practicetransitionsinstitute.com/testimonials",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid0m6cS5eoMtzSAQKzUpBrTDmkFAtFATSBpRjkY6UR89z93nH9MKHrtjmqBik6dVut3l&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/p/DhWBp2HhZB3/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7541904200218128385/",
        label: "LinkedIn",
      },
    ],
    body: [
      "Grateful for kind words like these from Justus Williams, who bought his first practice.",
      "“Michael has made this such a smooth process for me. He knew my inexperience, but still guided and protected my decision making. I felt that everything was fairly and graciously handled. I am so grateful for his guidance. I am happy I was able to buy my first practice with Michael.”",
      "— Justus Williams, Practice Buyer",
    ],
  },
  {
    slug: "backstage-business-spotlight-dec-23",
    showNewsSummary: true,
    title: "Backstage Business Spotlight",
    description: "Honored to be featured in the Backstage Business Spotlight.",
    publishedAt: "2026-12-23",
    image: {
      src: "/media/backstage-business-spotlight-dec-23.webp",
      width: 1080,
      height: 1350,
      alt: "The Backstage Pass Backstage Business Spotlight card for Michael Njo, Dental Practice Transition Expert, Practice Transitions Institute, backstagedentistry.com.",
      caption: "Backstage Business Spotlight featuring Michael Njo of Dental Strategies.",
    },
    links: [
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02KMvfZtuPq7ehF3PsMhTAYDXmG9Ywws9wwU8bHRhEtA5og5moqPaANbQGQymDmpQfl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/p/DhTcYxEx3RY/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7541543183013433344/",
        label: "LinkedIn",
      },
    ],
    body: [
      "Honored to be featured in the Backstage Business Spotlight.",
      "Through Dental Strategies, I help dentists confidently navigate buying, selling, and transitioning practice ownership—practice valuations, succession planning, exit strategy, acquisitions, sales, and buy-in or buy-out guidance.",
      "Grateful to The Backstage Pass for the spotlight. You can learn more at backstagedentistry.com.",
    ],
  },
  {
    slug: "pti-2027-seminar-series",
    showNewsSummary: true,
    title: "PTI 2027 Seminar Series — Mastering Your Dental Transition",
    description:
      "The $150 end-of-year savings offer ended December 31, 2026. Registration remains open for the 2027 Mastering Your Dental Transition seminar series in Anaheim, San Francisco, and Sacramento.",
    category: "Events and Webinars",
    publishedAt: "2026-12-22",
    heroImageLabel: "December 22, 2026 announcement graphic",
    image: {
      src: "/media/pti-2027-seminar-series.webp",
      width: 1080,
      height: 1080,
      alt: "December 22, 2026 PTI 2027 Seminar Series announcement graphic for \"Mastering Your Dental Transition\": end-of-year savings of $247 (regular $397) through Dec 31, 2026, with Anaheim Mar 12, San Francisco Jul 30, and Sacramento Oct 15, 2027, led by Michael A. Njo, DDS, and Liz Armato. That $150 offer has ended.",
      caption: "December 22, 2026 PTI 2027 Seminar Series announcement graphic. The $150 end-of-year savings offer ended December 31, 2026.",
    },
    archives: [
      {
        publishedAt: "2026-12-30",
        title: "PTI 2027 Seminar Series — Last Chance to Save $150",
        image: {
          src: "/media/pti-2027-seminar-series-last-chance-dec-30.webp",
          width: 1080,
          height: 1080,
          alt: "Dated December 30, 2026 archive graphic for a last-chance reminder: \"Last chance to save $150. End-of-year offer ends December 31.\" PTI 2027 Seminar Series, Mastering Your Dental Transition, Anaheim, San Francisco, and Sacramento. This $150 offer ended December 31, 2026.",
          caption: "December 30, 2026 last-chance reminder graphic. The $150 offer ended December 31, 2026.",
        },
        links: [
          {
            href: "https://www.facebook.com/photo/?fbid=122161558767179596",
            label: "Facebook",
          },
          {
            href: "https://www.instagram.com/p/DhlewGwNUj9/",
            label: "Instagram",
          },
          {
            href: "https://www.linkedin.com/feed/update/urn:li:share:7544079229693444096/",
            label: "LinkedIn",
          },
        ],
        body: [
          "On December 30, 2026, Dr. Njo shared a last-chance reminder for the $150 end-of-year savings. That offer ended the next day, December 31, 2026.",
          "The December 22 announcement listed $247 for the first participant ($150 off the regular $397), and $197 for each additional attendee, through December 31, 2026.",
          "The 2027 seminar dates remain on the calendar, with standard registration at Practice Transitions Institute.",
        ],
      },
    ],
    links: [
      {
        href: "https://practicetransitionsinstitute.com/events/practice-transition-seminar",
        label: "View seminar dates and registration at PTI",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid0FjUhW79ecZWPXxLGi9gcntS3ADXCVpxdTTAZhHpRaNHL6zoczv5sC4zyiTu1kMvSl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/p/DhQ4NPXNbqi/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7541180120640843779/",
        label: "LinkedIn",
      },
    ],
    body: [
      "The $150 end-of-year savings offer ended December 31, 2026. Registration remains open at the standard rate for the 2027 PTI Seminar Series, \"Mastering Your Dental Transition.\"",
      "Whether you're considering buying, expanding, bringing on a partner, or eventually selling, this one-day seminar gives you practical guidance to help you understand your options and make informed decisions about your practice and your future.",
      "You'll learn how to increase practice value, determine when to start planning, evaluate your transition options, protect your financial future, assess today's market, and build the right team.",
      "📅 Choose the location that works for you:",
      "• Anaheim — March 12, 2027",
      "• San Francisco — July 30, 2027",
      "• Sacramento — October 15, 2027",
      "🕗 8:00 AM–3:00 PM, with breakfast, catered lunch, and educational materials included, plus complimentary one-on-one consultations from 3:30–5:00 PM. Liz Armato, COO of Practice Transitions Institute, and I will be leading the day.",
      "📞 Call (833) 784-1121",
      "✉️ Email info@practicetransitionsinstitute.com",
      "🌐 Visit practicetransitionsinstitute.com",
    ],
  },
  {
    slug: "dental-entrepreneur-fest-2027-panelist",
    showNewsSummary: true,
    title: "Dental Entrepreneur Fest 2027 — Panelist Announcement",
    description: "Dr. Michael Njo will join the Dental Entrepreneur Fest panel on Saturday, January 16, 2027, at the Renaissance Orlando at SeaWorld.",
    publishedAt: "2026-12-21",
    image: {
      src: "/media/dental-entrepreneur-fest-2027-panelist.webp",
      width: 1254,
      height: 1254,
      alt: "Dr. Michael Njo, DDS, on the Dental Entrepreneur Fest 2027 panelist flyer with a QR code for the January 16–17 event in Orlando.",
      caption: "Dr. Michael Njo joins the January 16 panel at Dental Entrepreneur Fest 2027.",
    },
    links: [
      {
        href: "https://dentalentrepreneurfest.com/",
        label: "View the festival program and registration",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02mEafpHSLstJPjKAjwjR1NrBhY43caS3m8WtuKFYUBeGgtvPUNwSM9Dy68dCSQaBXl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DhOTxtpPYGu/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7540818627487473665/",
        label: "LinkedIn",
      },
    ],
    body: [
      "Honored to be joining the panel at Dental Entrepreneur Fest 2027 in Orlando!",
      "On Saturday, January 16, 2027, I'll be at the Renaissance Orlando at SeaWorld alongside practice owners, coaches, consultants, speakers, creators, and dental industry builders to connect, exchange real-world ideas, and talk about what it takes to grow a practice, business, and impact in dentistry.",
      "If you're heading to Orlando—or thinking about joining us—scan the QR code on the flyer or visit DentalEntrepreneurFest.com. I'd love to see you there and connect in person!",
    ],
  },
  ...communityStories,
  {
    slug: "best-seller-book",
    showNewsSummary: true,
    title: "#1 Best Seller Book",
    description:
      "Dr. Njo shares that Nancy Coy told him the Dental Practice Transitions Handbook, Second Edition, made the #1 Best Seller in Dentistry on Amazon Kindle.",
    publishedAt: "2026-12-16",
    image: {
      src: "/media/best-seller-book.webp",
      fallbackSrc: "/media/best-seller-book.png",
      width: 595,
      height: 1020,
      alt: "Graphic reading “#1 Best Seller in Dentistry, Amazon Kindle · Second Edition” above a portrait of Dr. Njo holding the Dental Practice Transitions Handbook.",
      caption: "The Dental Practice Transitions Handbook, Second Edition, made the #1 Best Seller in Dentistry on Amazon Kindle.",
    },
    links: [
      {
        href: "https://www.amazon.com/dp/B0HRL1C1LZ",
        label: "Dental Practice Transitions Handbook, Second Edition, on Amazon",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02eHhfAm6wQZafvc77QxuwACRkQ9AhyqVUAWLDT9bdtVRX2wG7u6Thr3HbqREeGrNnl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/p/DhBbYV1pPdo/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:share:7539005232354181126/",
        label: "LinkedIn",
      },
    ],
    body: [
      "My dear friend and colleague Nancy Coy shared that my new book, Dental Practice Transitions Handbook: A Blueprint for Buying and Selling Healthcare Practices in Different Economic Climates, Second Edition, made the #1 Best Seller in Dentistry on Amazon Kindle.",
      "Thank you to my colleagues, friends, clients, and future clients for ordering my book. Happy reading and learning!",
    ],
  },
  {
    slug: "nancy-kay-coy-podcast",
    showNewsSummary: true,
    title: "Nancy Kay Coy Podcast: Could Your Dental Practice Run Without You?",
    description: "Nancy Kay Coy and Dr. Michael Njo discuss how to build a dental practice that gives its owner more freedom and holds its value.",
    publishedAt: "2026-12-14",
    youtubeId: "35AYmBafq7A",
    image: {
      src: "/media/nancy-kay-coy-podcast.jpg",
      width: 1280,
      height: 720,
      alt: "Nancy Kay Coy and Dr. Michael Njo on Inside the Business, discussing whether a dental practice can run without its owner.",
      caption: "Inside the Business with Nancy Kay Coy and Dr. Michael Njo",
    },
    links: [
      { href: "https://www.youtube.com/watch?v=35AYmBafq7A", label: "Watch the episode on YouTube" },
      { href: "https://www.linkedin.com/feed/update/urn:li:activity:7538279530529042432/", label: "LinkedIn" },
      { href: "https://www.facebook.com/photo/?fbid=122159972025179596&set=a.122119981017179596", label: "Facebook" },
      { href: "https://www.instagram.com/njodentalstrategies/p/Dg8zCtURBsu/", label: "Instagram" },
    ],
    body: [
      "So much fun chatting with Nancy Kay Coy on a topic that's so important for a practice owner's well-being: could your dental practice run without you?",
      "We talked about building value, freedom, and a future you can step into when you're ready.",
    ],
  },
  {
    slug: "grok-bot-shout-out-thank-you-dr-glenn-vo",
    showNewsSummary: true,
    title: "Grok Bot Shout-Out: Thank You, Dr. Glenn Vo",
    description:
      "Dr. Njo shares how his team of Grok Bots helps him, and thanks Dr. Glenn Vo of Nifty Thrifty Dentists for introducing him to Grok Bot.",
    publishedAt: "2026-12-11",
    image: {
      src: "/media/grok-bot-shout-out-thank-you-dr-glenn-vo.webp",
      fallbackSrc: "/media/grok-bot-shout-out-thank-you-dr-glenn-vo.png",
      width: 1080,
      height: 1080,
      alt: "Navy graphic with a portrait of Dr. Njo and the words “My Grok Bot Team. Good help makes all the difference. They draft. I review. I decide.” above “Thank you, Dr. Glenn Vo of Nifty Thrifty Dentists!”.",
      caption: "Dr. Njo thanks Dr. Glenn Vo of Nifty Thrifty Dentists for introducing him to Grok Bot.",
    },
    links: [
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid031CNLf1Utpn7Yc1od2utixKjg9VjzQf5EtUQmQ9MzjgDs6A7cCAZSKWbjLuUAgRSLl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/Dg0pjNUOwa0/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/posts/michael-njo-dds_grokbot-ai-dentalpractice-share-7537192490890702848-QRQ9/",
        label: "LinkedIn",
      },
    ],
    body: [
      "I’ll be honest: I’m amazed at how well my Grok Bots are working for me.",
      "I have a whole team of them, and each one has a job. One gives me a morning briefing with my day’s appointments, the emails that need a reply, and the decisions that need me. One files client emails into the right OneNote notebooks. One posts to my Facebook, Instagram, and LinkedIn every morning, and another drafts my Constant Contact emails. Others draft outreach to dental leads and keep my trackers and contacts current, build valuation workbooks and engagement packets, and help me prep for my Inside Success documentary. There’s even one that helps me practice piano.",
      "The best part? Nothing goes out without my approval. They draft, I review, and I decide.",
      "And a special shout-out and thank-you to Dr. Glenn Vo of Nifty Thrifty Dentists! Glenn wrote the foreword to my Dental Practice Transitions Handbook, Second Edition, and he’s the one who introduced me to Grok Bot through his Nifty Thrifty podcast. Thank you, Glenn, for getting me started!",
      "After 3+ decades in dentistry, I can tell you: good help makes all the difference.",
      "#GrokBot #AI #DentalPractice #Dentistry #NiftyThriftyDentists #PracticeTransitions",
    ],
  },
  {
    slug: "hy-smith-loom-video",
    showNewsSummary: true,
    title: "Hy Smith Loom Video",
    description:
      "Dr. Njo talks about his mentor and friend Hy Smith, why he wrote the Second Edition, and the lessons from Hy that shaped it.",
    publishedAt: "2026-12-11",
    image: {
      src: "/media/hy-smith-loom-video.webp",
      fallbackSrc: "/media/hy-smith-loom-video.png",
      width: 480,
      height: 270,
      alt: "Still from Dr. Njo’s Loom video about his mentor and friend Hy Smith and the Dental Practice Transitions Handbook, Second Edition.",
      caption: "Dr. Njo’s video about his mentor and friend Hy Smith.",
    },
    links: [
      {
        href: "https://www.loom.com/share/7ad6f36081534b06bb17a1f0883db0ab",
        label: "Watch the video on Loom",
      },
      {
        href: "https://www.facebook.com/reel/1180405291144310",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/njodentalstrategies/reel/Dgz-0zePGvX/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7537165189016719360/",
        label: "LinkedIn",
      },
    ],
    body: [
      "My mentor and friend Hy Smith spent more than forty years at the Pride Institute, and a lot of what I teach comes from what I learned from him. In this short video, I talk about why I wrote the Second Edition of the Dental Practice Transitions Handbook, and the lessons from Hy that shaped it.",
    ],
  },
  {
    slug: "tpds-2027-leadership-council",
    showNewsSummary: true,
    title: "TPDS 2027 Leadership Council",
    description:
      "Dr. Njo shares that he has been appointed to the 2027 Leadership Council of The Peninsula Dental Society (TPDS).",
    publishedAt: "2026-12-10",
    image: {
      src: "/media/tpds-2027-leadership-council.webp",
      fallbackSrc: "/media/tpds-2027-leadership-council.png",
      width: 1080,
      height: 1080,
      alt: "Navy graphic with a portrait of Dr. Njo and the words “Honored to Serve, 2027 Leadership Council, The Peninsula Dental Society” above “Michael Njo, DDS”.",
      caption: "Dr. Njo joins the 2027 Leadership Council of The Peninsula Dental Society.",
    },
    links: [
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid0rq3E574QuE2xwiiRpPin1Toqe82T5D6ZHp9WzixAcE9GgXUwyyg4h64ynKHcx7epl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DgyBwK-hKxE/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/posts/michael-njo-dds_peninsuladentalsociety-tpds-leadership-share-7536891890923909120-NEa7",
        label: "LinkedIn",
      },
    ],
    body: [
      "I’m honored to share that I’ve been appointed to the 2027 Leadership Council of The Peninsula Dental Society (TPDS).",
      "Thank you to our 2027 President, Dr. Jennifer Silvers, and the TPDS Board of Directors for this appointment. I look forward to contributing my time, experience, and perspective from 3+ decades in dentistry, and to working alongside my fellow council members to serve our dental community in the year ahead.",
      "Congratulations to all of the 2027 Leadership Council members!",
      "#PeninsulaDentalSociety #TPDS #Leadership #Dentistry #DentalCommunity",
    ],
  },
  {
    slug: "howard-farran-dentaltown-review",
    title: "Howard Farran Dentaltown Review",
    description:
      "Dr. Njo thanks Dr. Howard Farran for his Dentaltown review of the Second Edition and for urging dentists to ask transition questions early.",
    category: "Press & Reviews",
    publishedAt: "2026-12-10",
    image: {
      src: "/media/howard-farran-dentaltown-review.webp",
      fallbackSrc: "/media/howard-farran-dentaltown-review.png",
      width: 1080,
      height: 1350,
      alt: "Dentaltown graphic with Dr. Howard Farran and the quote “If the selling dentist leaves on Friday, how much of the business will still be there on Monday?” beside the Dental Practice Transitions Handbook, Second Edition.",
      caption: "Dr. Howard Farran’s Dentaltown review of Dental Practice Transitions Handbook, Second Edition.",
    },
    link: {
      href: "https://www.amazon.com/dp/B0HRL1C1LZ",
      label: "Dental Practice Transitions Handbook, Second Edition, on Amazon",
    },
    links: [
      {
        href: "https://www.amazon.com/dp/B0HRL1C1LZ",
        label: "Dental Practice Transitions Handbook, Second Edition, on Amazon",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02wcefh4hMPGNrAGZhgQwaj6WZFtevqdj2QewM8TUH7LrWXciB7gv8qL4tEzZJCkWal&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DgxYtv0pbXc/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7536801625341022209/",
        label: "LinkedIn",
      },
    ],
    body: [
      "I was genuinely moved to read Dr. Howard Farran’s review of the second edition of my Dental Practice Transitions Handbook on Dentaltown. Seeing the book reach #1 in Dentistry on Amazon was a thrill. Reading Howard’s take on it was especially meaningful to me.",
      "Howard opened with an observation that stayed with me: “Most dentists will sell a practice once. The buyer across the table may do it for a living.” He went on to explain why two practices with the same annual collections can be worth very different amounts, what sellers should look for beyond the headline price in a DSO offer, and what associates should ask before buying into a practice.",
      "As I told Howard in my reply, I’m especially grateful he encouraged dentists to ask these questions early. Whether you’re an associate hoping to become a partner or an owner thinking about retirement, starting that conversation early gives you more time to decide what matters to you and your family. That’s why I wrote the book.",
      "Thank you, Howard. I’ve admired you for a long time. Through Dentaltown, you’ve given dentists a place to ask questions they might hesitate to ask anywhere else and get honest answers from colleagues who’ve been there. It means a great deal to me that you shared my work with the community you’ve built.",
    ],
  },
  {
    slug: "insurance-playbook-webinar-reminder",
    showNewsSummary: true,
    title: "The 2027 Insurance Playbook webinar reminder",
    description: "Dr. Njo shared this reminder on December 9, 2026, before the Insurance Untangled panel. The live session has ended.",
    publishedAt: "2026-12-09",
    body: [
      "Dr. Njo’s December 9 social post, shared before the webinar:",
      "“Today’s the day! I’m on the panel for Insurance Untangled’s live webinar, The 2027 Insurance Playbook, this morning from 9 to 11 AM Pacific (12 to 2 PM Eastern), with 2 CE credits. I’ll be joining Laura Johnston, Sharyn Weiss, Tessina Bullock, and Courtney Staiger. I hope you’ll join us.”",
    ],
    image: {
      src: "/media/insurance-playbook-banner.png",
      width: 640,
      height: 200,
      alt: "The 2027 Insurance Playbook panel with Dr. Njo, Laura Johnston, Sharyn Weiss, Tessina Bullock and Courtney Staiger",
      caption: "",
    },
    links: [
      {
        href: "https://www.facebook.com/photo/?fbid=122159429019179596&set=a.122119981017179596",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/Dguz5DoM3qf/",
        label: "Instagram",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7536439596448894976/",
        label: "LinkedIn",
      },
      {
        href: "/media/insurance-playbook-square-instagram.png",
        label: "View the square Instagram graphic",
      },
    ],
  },
  {
    slug: "handbook-70-percent-of-collections",
    showNewsSummary: true,
    title: "Why the handbook challenges the 70% of collections rule",
    description: "Dr. Michael Njo’s second edition uses two practices with the same collections to show why a buyer also needs to understand profit and risk.",
    publishedAt: "2026-12-09",
    body: [
      "On December 8, Dr. Michael Njo shared the November 23 press release for the second edition of his Dental Practice Transitions Handbook. It asks a buyer to compare two practices that each collect $1.5 million a year. A fixed percentage would give both the same price. The handbook shows why their earnings, hygiene programs, team stability and facilities can lead to different valuations.",
    ],
    image: {
      src: "/media/handbook-second-edition-cover.webp",
      width: 1120,
      height: 1400,
      alt: "Dental Practice Transitions Handbook, Second Edition, by Dr. Michael Njo",
      caption: "",
    },
    links: [
      {
        href: "https://www.einpresswire.com/article/958386706/dr-michael-njo-s-new-handbook-challenges-the-70-of-collections-rule-for-dental-practice-sales",
        label: "Read the November 23 press release",
      },
      {
        href: "https://www.linkedin.com/posts/michael-njo-dds_excited-to-share-our-new-press-release-share-7536078086145069056-EjiE/",
        label: "LinkedIn",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid021AHvgCqqRHfPwdusZPEUKrQZAoF4ZSSgmknwUuLCJpFbJykYPvpqXxNoSLvTJAkQl&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DgsPfn2RSTq/",
        label: "Instagram",
      },
    ],
  },
  {
    slug: "finverified-advisory-board",
    showNewsSummary: true,
    title: "Dr. Michael Njo joins the FinVerified Advisory Board",
    description: "Dr. Njo announced his advisory board role with FinVerified, a company focused on how practices handle patient payments.",
    publishedAt: "2026-12-09",
    body: [
      "Dr. Michael Njo announced his membership on November 18. In his work with dental practice owners, he sees the importance of being able to trace a payment. FinVerified’s work includes documenting patient identity, consent and payment records.",
    ],
    links: [
      {
        href: "https://www.finverified.ai/",
        label: "About FinVerified",
      },
      {
        href: "https://www.linkedin.com/feed/update/urn:li:activity:7528890265508679680/",
        label: "LinkedIn",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid02TzRfxK9CEopZ5U1zixcF2JzdKGBrwZiXxQP2jVeaAALmjQkNcc4BL7pBbnEEZA79l&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/Df5LOWGvhio/",
        label: "Instagram",
      },
    ],
  },
  {
    slug: "dugoni-school-lunch-and-learn",
    showNewsSummary: true,
    title: "During and Beyond Dental School at Dugoni",
    description: "At a Dugoni Business Club Lunch & Learn, dental students explored their first contracts, career options and paths to ownership.",
    publishedAt: "2026-12-09",
    body: [
      "In “During and Beyond Dental School,” Dr. Njo spoke with students at the Arthur A. Dugoni School of Dentistry about reading an associate agreement and asking questions before taking a first job. The Dugoni Business Club hosted the October 8 Lunch & Learn.",
    ],
    links: [
      {
        href: "https://practicetransitionsinstitute.com/blog/empowering-next-generation-dugoni-lunch-learn",
        label: "Read the PTI Lunch & Learn recap",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid026fjNWYARDmCbWMUYP6BYDffsKZs1wYGu6oFQQ6tws4kpkp1Huw3yc3qCisCHHCnnl&id=61585387898445",
        label: "Facebook",
      },
    ],
  },
  {
    slug: "smcds-associate-workshop",
    showNewsSummary: true,
    title: "An associate workshop at the SMCDS compliance symposium",
    description: "At the Peninsula Dental Compliance Symposium, Dr. Njo worked with associate dentists on evaluating early job opportunities.",
    publishedAt: "2026-12-09",
    body: [
      "Dr. Njo’s workshop at the SMCDS Peninsula Dental Compliance Symposium connected the search for an associate position with longer-term ownership plans. Participants considered how the choices they make in a first job can shape the practice they might eventually buy.",
    ],
    links: [
      {
        href: "https://practicetransitionsinstitute.com/blog/smcds-peninsula-dental-compliance-symposium-associate-workshop",
        label: "Read the PTI workshop recap",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid037CkCKdy9c9NeAR8ZX4QxQUGkQZLRaVt1JYFFLZxviwvFn2M9DRgwfYoajA5Jzz63l&id=61585387898445",
        label: "Facebook",
      },
      {
        href: "https://www.instagram.com/p/DYM_uWEm_4T/",
        label: "Instagram",
      },
    ],
  },
  {
    slug: "teaching-dental-practice-transitions",
    showNewsSummary: true,
    title: "Teaching practice transitions at Dugoni, in Utah and at The Phillips Group",
    description: "Dr. Njo shares three moments from his teaching and speaking work with dental students and colleagues.",
    publishedAt: "2026-12-09",
    body: [
      "At the Arthur A. Dugoni School of Dentistry, Dr. Njo led a workshop on practice transitions. He also joined the Panel of Experts at the Utah Leadership Conference and shared a presentation at The Phillips Group.",
    ],
    links: [
      {
        href: "https://www.instagram.com/p/DXC1AMWEjdU/",
        label: "Dugoni transitions workshop on Instagram",
      },
      {
        href: "https://www.instagram.com/p/DXC1MqLkjav/",
        label: "Utah Leadership Conference panel on Instagram",
      },
      {
        href: "https://www.facebook.com/permalink.php?story_fbid=pfbid0umjQnTsYuPuzKnqRjH8jP8o4mEE2BeVazsxDT6FRZHJ4KTEgyLbmqQTbpyZjWyz5l&id=61585387898445",
        label: "The Phillips Group presentation on Facebook",
      },
    ],
  },
  {
    slug: "dr-michael-njo-featured-on-next-level-ceo-tv",
    title: "Dr. Michael Njo Featured on Next Level CEO TV",
    description:
      "Dr. Michael Njo appears on Next Level CEO, the educational series hosted by Daymond John, discussing practice value, financial sustainability, and ownership transitions.",
    publishedAt: "2026-12-01",
    image: {
      src: "/dr-njo-headshot-2026.webp",
      width: 766,
      height: 920,
      alt: "Dr. Michael Njo, DDS, professional headshot.",
      caption: "Dr. Michael Njo, DDS.",
    },
    link: nextLevelCeoEpisodeLink,
    links: [nextLevelCeoEpisodeLink, nextLevelCeoPressReleaseLink],
    body: [
      "Dr. Michael Njo, founder of Dental Strategies and the Practice Transitions Institute, is featured on Next Level CEO, an educational series hosted by Daymond John.",
      "In the episode, Dr. Michael Njo discusses how dentists can evaluate practice value beyond collection-based estimates, assess financial sustainability, prepare for ownership transitions, and build teams capable of operating with greater independence.",
      "“Start preparing for a transition while you still have choices,” said Dr. Michael Njo.",
    ],
  },
  // Publish by merging on November 18, 2026 (America/Los_Angeles), never earlier.
  // publishedAt is display/schema metadata; community posts have no date gate.
  {
    slug: "dental-practice-transitions-handbook-second-edition-bestseller",
    title: "Dental Practice Transitions Handbook, Second Edition, Hits #1 Best Seller",
    description:
      "A thank-you from Dr. Njo as the Second Edition reaches Amazon’s #1 Best Seller spot in Dentistry.",
    publishedAt: "2026-11-18",
    socialImage: {
      src: "/media/handbook-bestseller-social.jpg",
      width: 1200,
      height: 639,
      alt: "Nancy Coy and Dr. Michael Njo on a video call with the handbook’s Amazon bestseller listing on screen.",
    },
    image: bestsellerCloseUp,
    imageLayout: "stacked-hero",
    images: [
      bestsellerCloseUp,
      {
        src: "/media/dental-practice-transitions-handbook-second-edition-bestseller.webp",
        width: 2000,
        height: 1065,
        alt: "Video call in which Nancy Coy shares the Amazon listing for Dr. Michael Njo’s Dental Practice Transitions Handbook, Second Edition, showing the #1 Best Seller badge in Dentistry, with Dr. Njo on the call.",
        caption: "Nancy Coy shares the Second Edition’s #1 Best Seller listing in Dentistry with Dr. Njo.",
      },
    ],
    link: {
      href: "https://www.amazon.com/dp/B0HRL1C1LZ",
      label: "Dental Practice Transitions Handbook, Second Edition, on Amazon",
    },
    body: [
      "My dear friend and colleague, Nancy Coy, shared that my new book, Dental Practice Transitions Handbook: A Blueprint for Buying and Selling Healthcare Practices in Different Economic Climates, Second Edition, reached #1 Best Seller in Dentistry.",
      "Thank you to my colleagues, friends, clients, and future clients for ordering my book. Happy reading and learning!",
    ],
  },
  {
    slug: "dental-lifestyles-40-over-40-2026",
    title: "Dr. Njo Named a Dental Lifestyles 40 Over 40 Awardee for 2026",
    description:
      "Dr. Njo is honored to be named one of Dental Lifestyles Magazine’s 2026 40 Over 40 awardees after more than 30 years in dentistry.",
    publishedAt: "2026-10-23",
    imageLayout: "stacked-hero",
    socialImage: {
      src: "/media/dental-lifestyles-40-over-40-og.jpg",
      width: 1200,
      height: 630,
      alt: "Congratulations graphic for Dr. Michael Njo, 2026 Dental Lifestyles 40 Over 40 honoree, with his portrait and Dental Strategies and Practice Transitions Institute.",
    },
    image: {
      src: "/media/dental-lifestyles-40-over-40-honoree-2026.webp",
      width: 1247,
      height: 1261,
      alt: "Congratulations graphic for Dr. Michael Njo, 2026 Dental Lifestyles 40 Over 40 honoree, with his portrait and Dental Strategies and Practice Transitions Institute.",
      caption: "Congratulations, Dr. Michael Njo! 2026 Dental Lifestyles 40 Over 40 Honoree.",
    },
    images: [
      {
        src: "/media/dental-lifestyles-40-over-40-honoree-2026.webp",
        width: 1247,
        height: 1261,
        alt: "Congratulations graphic for Dr. Michael Njo, 2026 Dental Lifestyles 40 Over 40 honoree, with his portrait and Dental Strategies and Practice Transitions Institute.",
        caption: "Congratulations, Dr. Michael Njo! 2026 Dental Lifestyles 40 Over 40 Honoree.",
      },
      {
        src: "/media/dental-lifestyles-magazine-16th-issue.webp",
        width: 1024,
        height: 567,
        alt: "Promo for the October 2026 issue of Dental Lifestyles Magazine, showing the 16th-issue spread and cover with the 40 Over 40 awardees.",
        caption: "Dental Lifestyles Magazine, 16th issue / October 2026.",
      },
    ],
    link: {
      href: "https://dentallifestylesmagazine.com/dental-lifestyles-magazine-16th-issue/",
      label: "Read the issue",
    },
    body: [
      "I am honored to be named one of Dental Lifestyles Magazine’s 2026 40 Over 40 awardees!",
      "After more than 30 years in dentistry, I’m grateful for the opportunities to learn, grow, and support fellow dentists as they navigate the many stages of practice ownership and transition.",
      "Thank you to Dental Lifestyles Magazine and the Nifty Thrifty Dentists community for this recognition. I’m proud to be part of a profession that continues to inspire me, and I look forward to helping more dentists build meaningful, successful futures.",
    ],
  },
  {
    slug: "irreplaceable-leah-roling",
    title: "Dr. Njo recommends IrReplaceable by Leah Roling",
    description:
      "Dr. Njo shares why Leah Roling’s IrReplaceable, on building accountable teams and growing without burnout, matters for practice owners.",
    publishedAt: "2026-10-23",
    socialImage: {
      src: "/media/irreplaceable-leah-roling-og.jpg",
      width: 1200,
      height: 630,
      alt: "Dr. Njo holding a copy of IrReplaceable by Leah Roling.",
      cacheVersion: "3",
    },
    image: {
      src: "/media/irreplaceable-leah-roling-dr-njo.webp",
      width: 1122,
      height: 1402,
      alt: "Dr. Njo holding a copy of IrReplaceable by Leah Roling.",
      caption: "Dr. Njo with Leah Roling’s IrReplaceable.",
    },
    body: [
      "As a dentist and practice consultant, I see how easily business owners become the person everyone depends on for every decision. The focus of Leah Roling’s IrReplaceable—building accountable teams and growing without burnout—speaks directly to that challenge. Role clarity, ownership, and strong leadership are essential to building a business that supports both its team and its owner. These are meaningful topics for any practice owner who wants sustainable growth and more freedom.",
    ],
  },
  {
    slug: "backstage-business-spotlight-michael-njo",
    title: "Backstage Business Spotlight: Michael Njo",
    description:
      "Meet Michael Njo, founder of Dental Strategies and today’s Backstage Business Spotlight. He is a dental practice transition specialist, consultant, and advisor who helps dentists navigate buying, selling, and transitioning practice ownership.",
    publishedAt: "2026-09-21",
    image: {
      src: "/media/backstage-business-spotlight-michael-njo.webp",
      width: 1024,
      height: 1024,
      alt: "Backstage Business Spotlight graphic featuring Michael Njo, dental practice transition expert and founder of Dental Strategies.",
      caption: "Backstage Business Spotlight featuring Michael Njo of Dental Strategies.",
    },
    body: [
      "Meet Michael Njo, founder of Dental Strategies and today’s Backstage Business Spotlight.",
      "Michael is a dental practice transition specialist, consultant, and advisor who helps dentists confidently navigate the process of buying, selling, and transitioning practice ownership.",
      "Through Dental Strategies, Michael provides practice valuations, succession planning, exit strategy development, acquisitions, sales, and buy-in or buy-out guidance. His work is especially valuable for practice owners who want to begin preparing several years before a potential transition.",
      "Michael is not a transaction-only broker. He takes the time to understand each dentist’s goals, evaluate the practice, and develop a thoughtful plan that protects what the owner has built while creating the right path forward.",
      "His clinical background gives him firsthand insight into the professional and personal considerations involved in practice ownership. After a C6-C7 disc injury led him to transition away from clinical dentistry, Michael brought that experience into his advisory work, helping other dentists approach change with greater clarity and preparation.",
      "Michael also supports buyers searching for the right practice and helps structure doctor-to-doctor transitions that create sustainable, mutually beneficial outcomes.",
      "Known for his relationship-first approach, Michael has built much of his business through direct referrals and long-term professional trust. He works closely with dental CPAs, attorneys, lenders, consultants, and wealth advisors to help practice owners make informed decisions at every stage.",
      "We’re proud to spotlight Michael Njo and recognize the strategic guidance, clinical perspective, and commitment to thoughtful dental practice transitions that he brings to the Backstage community.",
      "Discover more members of the Backstage community at backstagedentistry.com.",
    ],
    link: {
      href: "https://www.linkedin.com/in/michael-njo-dds/",
      label: "Connect with Michael Njo on LinkedIn",
    },
  },
  {
    slug: "peninsula-dental-society-merger",
    title: "A stronger future for organized dentistry",
    description: "Dr. Michael Njo celebrates the collaboration behind The Peninsula Dental Society and the merger of SMCDS and MPDS.",
    publishedAt: "2026-10-23",
    image: {
      src: "/media/peninsula-dental-society-merger.webp",
      width: 1448,
      height: 1086,
      alt: "Group gathered in front of The Peninsula Dental Society sign.",
      caption: "The Peninsula Dental Society.",
    },
    body: [
      "The results of collaboration—making organized dentistry stronger through the merger of SMCDS and MPDS.",
      "The Peninsula Dental Society emerges stronger, better connected, and better positioned to serve our members, our profession, and the communities we represent.",
      "Together, we are building a stronger future for dentistry!",
    ],
  },
  {
    slug: "diana-fat-board-of-regents",
    title: "Dr. Diana Fat appointed to the University of the Pacific Board of Regents",
    description:
      "Dr. Michael Njo congratulates longtime client Dr. Diana Fat, a distinguished Sacramento prosthodontist, on her appointment to the University of the Pacific Board of Regents.",
    publishedAt: "2026-08-28",
    image: {
      src: "/media/diana-fat-board-of-regents.webp",
      width: 1003,
      height: 1568,
      alt: "Dr. Michael Njo and Dr. Diana Fat standing in her Sacramento dental office, with a graphic announcing her appointment to the University of the Pacific Board of Regents.",
      caption: "Congratulations to Dr. Diana Fat on her appointment to the University of the Pacific Board of Regents.",
    },
    links: [
      { href: "https://www.facebook.com/photo/?fbid=122160320649179596&set=a.122119981017179596", label: "Facebook" },
      { href: "https://www.instagram.com/njodentalstrategies/p/DhGlf2ytG5O/", label: "Instagram" },
      { href: "https://www.linkedin.com/feed/update/urn:li:activity:7539367463000621056/", label: "LinkedIn" },
    ],
    body: [
      "I am so proud to congratulate my longtime client of more than 20 years, Dr. Diana Fat, a distinguished Sacramento prosthodontist, on her appointment to the University of the Pacific Board of Regents.",
      "Diana continues to make a meaningful difference in dentistry, in her community, and now for our alma mater. Congratulations, Diana—this honor is so well deserved!",
      "#UniversityOfThePacific #BoardOfRegents #PacificProud #DentalLeadership",
    ],
  },
  {
    slug: "practice-blueprint-roseville-aug-2026",
    title: "The Practice Blueprint dinner",
    description:
      "Great night with great Dentists and referral partners at The Practice Blueprint dinner. Thank you Provide, Patterson, Kohan, Carr, and Dr. Diana Fat.",
    publishedAt: "2026-08-28",
    image: {
      src: "/media/poe-roseville-aug-2026.webp",
      width: 864,
      height: 1821,
      alt: "The Practice Blueprint recap collage from an exclusive dinner with industry leaders, showing a restaurant table, a standing group, and black-and-white shots of the welcome sign, table setting, branded notebook, and gift bags.",
      caption: "The Practice Blueprint dinner recap — an exclusive evening with dentists and referral partners.",
    },
    body: [
      "Great night with great Dentists and referral partners! Thank you Provide, Patterson, Kohan, and Carr for including me at this vibrant event. It is so fun to enjoy an evening with Dentists who have dreams and a team that can realize those dreams!",
      "Thank you to my dear friend, colleague, and long time client Dr. Diana Fat for welcoming us to her family restaurant.",
    ],
  },
  {
    slug: "another-perfect-match",
    title: "Another perfect match",
    description:
      "Another perfect match! Dr. Michael Njo is excited to have both clients matched—a former Dugoni Business Club student with an accomplished practitioner.",
    publishedAt: "2026-08-25",
    image: {
      src: "/media/bill-mikki-porch.webp",
      width: 1199,
      height: 1600,
      alt: "Young woman and older man smiling on the brick porch of a house numbered 257.",
      caption: "Young woman and older man smiling on the brick porch of a house numbered 257.",
    },
    images: [
      {
        src: "/media/bill-mikki-porch.webp",
        width: 1199,
        height: 1600,
        alt: "Young woman and older man smiling on the brick porch of a house numbered 257.",
        caption: "Young woman and older man smiling on the brick porch of a house numbered 257.",
      },
      {
        src: "/media/bill-mikki-trio.webp",
        width: 1200,
        height: 1600,
        alt: "Three people smiling outdoors in front of a burgundy building.",
        caption: "Three people smiling outdoors in front of a burgundy building.",
      },
    ],
    body: [
      "Another perfect match! So excited to have both of my clients matched- with my former Dugoni Business Club Student with an accomplished practitioner!",
      "Bill and Mikki, thank you for your incredibly thoughtful words and for trusting me to help guide such an important transition. It was truly an honor to support you in finding the right successor for the practice, patients, team, and legacy you worked so hard to build.",
    ],
  },
  {
    slug: "beyond-the-chair-anaheim",
    title: "The Dental Practice Beyond the Chair",
    description:
      "A 5-hour working session on September 25, 2026 in Anaheim for dentists and practice owners building enterprise value, intellectual property, wealth, and legacy.",
    publishedAt: "2026-08-24",
    image: {
      src: "/media/promotional-flyer-dental-strategies.webp",
      width: 1414,
      height: 2000,
      alt: "Promotional flyer for The Dental Practice Beyond the Chair, a September 25, 2026 working session in Anaheim led by Michael A. Njo, DDS.",
      caption: "The Dental Practice Beyond the Chair — September 25, 2026 at The Phillips Group in Anaheim.",
    },
    body: [
      "The Dental Practice Beyond the Chair is a 5-hour working session for dentists and practice owners, with the subtitle Building Enterprise Value, Intellectual Property, Wealth, and Legacy.",
      "The session is September 25, 2026, from 8:30 AM to 1:30 PM, at The Phillips Group, 2300 E. Katella Ave, Suite 405, Anaheim, CA. It is led by Michael A. Njo, DDS, Director, Dental Strategies.",
      "Current session details are on the Practice Transitions Institute events page. Contact Dr. Njo with questions about the working session.",
    ],
  },
  {
    slug: "amazing-4-days-with-industry-leaders",
    title: "An Amazing 4 Days with Industry Leaders",
    description: "Highlights from four days of conversations with industry leaders in dentistry and healthcare.",
    publishedAt: "2026-08-13",
    embedUrl: "https://www.instagram.com/reel/Db9NKdHJAk2/embed",
    embedTitle: "Instagram reel: An Amazing 4 Days with Industry Leaders",
    body: [
      "An amazing four days with industry leaders. These conversations brought together the people and perspectives that help move dentistry forward.",
      "Dr. Njo values time spent with peers who are committed to thoughtful growth, stronger practices, and meaningful support for the dentists they serve. The original video is shared below with credit to Backstage Dentistry.",
    ],
  },
  {
    slug: "panel-of-experts-dinner-roseville",
    title: "Great Night with Dentists and Referral Partners",
    description:
      "Highlights from the August 14 Panel of Experts dinner, with thanks to Provide, Patterson, Sarv Designs, and Carr.",
    publishedAt: "2026-08-14",
    image: {
      src: "/media/panel-of-experts-dinner-group.webp",
      width: 1490,
      height: 2023,
      alt: "Dr. Michael Njo with dentists and referral partners at the Panel of Experts dinner.",
      caption: "The August 14 Panel of Experts dinner with dentists and referral partners.",
    },
    images: [
      {
        src: "/media/panel-of-experts-dinner-group.webp",
        width: 1490,
        height: 2023,
        alt: "Dr. Michael Njo with dentists and referral partners at the Panel of Experts dinner.",
        caption: "Dentists and referral partners at the Panel of Experts dinner.",
      },
      {
        src: "/media/IMG_4923.webp",
        width: 1600,
        height: 2133,
        alt: "Dr. Michael Njo autographing Dental Practice Transitions Handbook at the Panel of Experts dinner.",
        caption: "Dr. Njo autographing the Dental Practice Transitions Handbook.",
      },
      {
        src: "/media/panel-of-experts-dinner-table.webp",
        width: 1505,
        height: 2038,
        alt: "Panel of Experts dinner table with dentists and referral partners.",
        caption: "A table of dentists and referral partners at the Panel of Experts dinner.",
      },
    ],
    body: [
      "Great night with great dentists and referral partners. Thank you to Provide, Patterson, Sarv Designs, and Carr for including Dr. Njo at this vibrant event.",
      "It is always energizing to spend an evening with dentists who have ambitious goals and a team that can help bring those goals to life.",
      "Dr. Njo was honored to autograph the Dental Practice Transitions Handbook during the evening. The Practice Blueprint dinner followed on August 27 at Fats Asia Bistro in Roseville.",
    ],
  },
  {
    slug: "found-anissa-broussard-book-launch",
    title: "FOUND: Dr. Anissa Broussard's New Book",
    description:
      "Dr. Michael Njo celebrates the launch of FOUND by Dr. Anissa Broussard, on how AI is quietly choosing which practices get recommended to patients.",
    publishedAt: "2026-08-06",
    image: {
      src: "/media/found-book-launch-anissa-broussard.webp",
      width: 1068,
      height: 1600,
      alt: "Dr. Michael Njo and Dr. Anissa Broussard holding a copy of her book FOUND on a staircase.",
      caption: "Dr. Michael Njo with Dr. Anissa Broussard and her new book, FOUND.",
    },
    body: [
      "My friend Dr. Anissa Broussard just launched her book FOUND this week, and if you're in dental or healthcare, you need this.",
      "It's about how AI is quietly choosing which practices get recommended to patients, and which ones get skipped entirely. The window to get ahead of this is open right now.",
      "Find the book at digitalfloss.com/found.",
    ],
  },
  {
    slug: "backstage-retreat-2026-orlando",
    title: "Backstage Retreat 2026 in Orlando",
    description:
      "An amazing time in Florida with fellow Key Opinion Leaders working on making our industry great, including a book signing with all 29 authors under one roof.",
    publishedAt: "2026-08-03",
    image: {
      src: "/media/backstage-retreat-2026-book-signing.webp",
      width: 1600,
      height: 854,
      alt: "Backstage Retreat 2026 book signing in Orlando on July 30, 2026, with contributing authors holding copies of The Dental Exit Blueprint.",
      caption: "Backstage Retreat 2026 book signing, Orlando, July 30, 2026.",
    },
    images: [
      {
        src: "/media/backstage-retreat-2026-book-signing.webp",
        width: 1600,
        height: 854,
        alt: "Backstage Retreat 2026 book signing in Orlando on July 30, 2026, with contributing authors holding copies of The Dental Exit Blueprint.",
        caption: "All 29 authors and Key Opinion Leaders under one roof for The Dental Exit Blueprint book signing.",
      },
      {
        src: "/media/backstage-disney-world-2026.webp",
        width: 1200,
        height: 1600,
        alt: "Dr. Michael Njo with three fellow Backstage Mastermind members holding tickets outside at Disney World.",
        caption: "Fun at Disney World with fellow Backstage Mastermind members.",
      },
    ],
    body: [
      "Orlando Retreat: an amazing time in Florida with fellow Key Opinion Leaders working on making our industry great!",
      "How exciting to have all 29 authors and Key Opinion Leaders under one roof for a book signing. What great energy and great talent in one room. Dr. Njo is a contributing author to The Dental Exit Blueprint, with two chapters in the book: “Know Your Exit Options” and “Plan What Comes Next.”",
      "Experiencing one of the three core values of the Backstage Mastermind: abundance, kindness, and fun. Fun at Disney World with fellow members.",
    ],
  },
  {
    slug: "dental-lifestyles-magazine-beyond-brokerage",
    title: "Featured in Dental Lifestyles Magazine: Beyond Brokerage",
    description:
      "Dr. Glenn Vo profiles Dr. Michael Njo's whole-person approach to dental practice transitions in the Summer 2026 issue of Dental Lifestyles Magazine.",
    publishedAt: "2026-07-20",
    image: {
      src: "/media/dental-lifestyles-summer-2026-feature-p25.webp",
      width: 1082,
      height: 1400,
      alt: "Dental Lifestyles Magazine feature 'Beyond Brokerage: Dr. Michael Njo's Whole-Person Approach to Dental Practice Transitions' by Dr. Glenn Vo.",
      caption: "Dental Lifestyles Magazine, Summer 2026 (15th issue), page 25.",
    },
    images: [
      {
        src: "/media/dental-lifestyles-summer-2026-cover.webp",
        width: 748,
        height: 920,
        alt: "Cover of Dental Lifestyles Magazine, Summer 2026, listing the feature on Dr. Michael Njo's whole-person approach to dental practice transitions.",
        caption: "The Summer 2026 cover, with the feature billed at the top.",
      },
      {
        src: "/media/dental-lifestyles-summer-2026-feature-p25.webp",
        width: 1082,
        height: 1400,
        alt: "Page 25 of Dental Lifestyles Magazine: Beyond Brokerage, by Dr. Glenn Vo.",
        caption: "Beyond Brokerage, page 25.",
      },
      {
        src: "/media/dental-lifestyles-summer-2026-feature-p26.webp",
        width: 1074,
        height: 1400,
        alt: "Page 26 of Dental Lifestyles Magazine: the continuation of Beyond Brokerage.",
        caption: "Beyond Brokerage, page 26.",
      },
    ],
    body: [
      "Dr. Michael Njo is featured in the Summer 2026 issue of Dental Lifestyles Magazine (15th issue). In “Beyond Brokerage: Dr. Michael Njo's Whole-Person Approach to Dental Practice Transitions,” Editor-in-Chief Dr. Glenn Vo tells the story of how a cervical spine injury ended Dr. Njo's clinical career, and how that transition became the foundation for Dental Strategies, Healthcare Strategies, and the Practice Transitions Institute.",
      "The article covers why Dr. Njo's work goes “beyond brokerage”: the difference between a sale and a transition, the lesson about great advisors and great teams he learned from his father, and why he keeps showing up for the next generation of dentists.",
      "Thank you to Dr. Glenn Vo and Dental Lifestyles Magazine for the feature.",
    ],
  },
  {
    slug: "san-francisco-seminar-july-2026",
    title: "Another Great Seminar in San Francisco",
    description:
      "Recap of the July 2026 Mastering Your Dental Transition seminar in San Francisco, with attendee feedback and photos from the room.",
    publishedAt: "2026-07-19",
    image: {
      src: "/media/sf-seminar-jul-2026-presenting.webp",
      width: 1200,
      height: 1600,
      alt: "Dr. Michael Njo presenting Mastering Your Dental Transition to dentists seated around a boardroom table at the July 2026 San Francisco seminar.",
      caption: "Dr. Njo presenting Mastering Your Dental Transition in San Francisco.",
    },
    images: [
      {
        src: "/media/sf-seminar-jul-2026-presenting.webp",
        width: 1200,
        height: 1600,
        alt: "Dr. Michael Njo presenting Mastering Your Dental Transition at the July 2026 San Francisco seminar.",
        caption: "Presenting Mastering Your Dental Transition.",
      },
      {
        src: "/media/sf-seminar-jul-2026-attendees.webp",
        width: 1200,
        height: 1600,
        alt: "Group photo of dentists attending the July 2026 San Francisco seminar, shown on the conference room display.",
        caption: "Attendees at the San Francisco seminar.",
      },
      {
        src: "/media/sf-seminar-jul-2026-duo.webp",
        width: 1200,
        height: 1600,
        alt: "Dr. Michael Njo standing with a colleague holding seminar materials at the San Francisco seminar venue.",
        caption: "With a colleague at the seminar venue.",
      },
    ],
    body: [
      "Another great seminar with dentists who care about their legacy! Some of what attendees shared:",
      "“This was a comprehensive, informative meeting... so much information... delivered in an entertaining manner. Thanks to Dr. Njo for not making me fall asleep.”",
      "“5 stars. Every dentist who cares about their practice legacy should attend.”",
      "“As a buyer there was so much information I had no clue about. Six hours went by fast. I will schedule a call to discuss my future and options with you.”",
      "Upcoming seminar dates are listed on the Practice Transitions Institute events page.",
    ],
  },
  {
    slug: "backstage-mastermind-dallas-retreat",
    title: "My First Backstage Mastermind Retreat in Dallas",
    description:
      "Dr. Michael Njo reflects on his first Backstage Mastermind Retreat in Dallas: generosity, wisdom, and a community of entrepreneurs helping one another succeed.",
    publishedAt: "2026-06-01",
    image: {
      src: "/media/backstage-launch-pod-dallas-2026.webp",
      width: 1600,
      height: 1136,
      alt: "Dr. Michael Njo with fellow Backstage Mastermind members in matching Launch Pod shirts at the Dallas retreat.",
      caption: "The Launch Pod group at the Backstage Mastermind Retreat in Dallas.",
    },
    body: [
      "I just attended my first Backstage Mastermind Retreat in Dallas, and I am still processing what an incredible experience it was.",
      "To be honest, I didn't know exactly what to expect. What unfolded over the weekend exceeded every expectation I had. The generosity, wisdom, and willingness of successful entrepreneurs to openly share their ideas, experiences, and support was truly remarkable. Being surrounded by some of the brightest minds, all committed to helping one another succeed, was both inspiring and humbling.",
      "What struck me most was the intentionality behind this community. The way this group has been carefully cultivated is both artful and powerful. From the moment I arrived, it was clear that everyone shared a common set of values, values that were not merely spoken, but genuinely lived. Over the course of several days, we learned together, collaborated together, and supported one another in ways that were deeply meaningful.",
      "Thank you to the Backstage community for an unforgettable pod session.",
    ],
  },
  {
    slug: "dugoni-business-club-highlights",
    title: "Dugoni Business Club: Symposium, Alumni Evening, and Celebration Lunch",
    description:
      "Dr. Michael Njo with the Dugoni Business Club: symposium, industry sponsors, alumni evening, celebration lunch, and golf with club leadership.",
    publishedAt: "2026-04-12",
    image: {
      src: "/media/dugoni-symposium-2023-keynote.webp",
      width: 1200,
      height: 1600,
      alt: "Dr. Michael Njo speaking at the podium during the Dugoni Business Club Symposium.",
      caption: "Speaking at the Dugoni Business Club Symposium.",
    },
    images: [
      {
        src: "/media/dugoni-symposium-2023-keynote.webp",
        width: 1200,
        height: 1600,
        alt: "Dr. Michael Njo speaking at the podium during the Dugoni Business Club Symposium.",
        caption: "Dugoni Business Club Symposium.",
      },
      {
        src: "/media/dugoni-symposium-2023-sponsors.webp",
        width: 1284,
        height: 924,
        alt: "Dr. Michael Njo with two industry sponsor representatives at the Dugoni Business Club Symposium vendor fair.",
        caption: "Thank you to our industry sponsors.",
      },
      {
        src: "/media/dugoni-symposium-2023-sponsor-team.webp",
        width: 1101,
        height: 732,
        alt: "Industry sponsor representatives gathered at the Dugoni Business Club Symposium vendor fair.",
        caption: "Industry sponsors at the symposium vendor fair.",
      },
      {
        src: "/media/dugoni-business-club-dinner.webp",
        width: 1200,
        height: 1600,
        alt: "Dr. Michael Njo at a long restaurant table with Dugoni Business Club members during an alumni evening.",
        caption: "Great evening at the Dugoni Alumni meeting with Business Club members.",
      },
      {
        src: "/media/dugoni-business-club-members.webp",
        width: 1600,
        height: 1200,
        alt: "Dr. Michael Njo standing with three Dugoni Business Club student members inside the Arthur A. Dugoni School of Dentistry.",
        caption: "With Dugoni Business Club members at the school.",
      },
      {
        src: "/media/dugoni-alumni-gala-table.webp",
        width: 1600,
        height: 1058,
        alt: "Dr. Michael Njo with Pacific Dugoni alumni colleagues and classmates in formal attire gathered around a table at an Alumni Association evening.",
        caption: "Alumni reunion: great seeing, and now working with, colleagues and classmates.",
      },
      {
        src: "/media/dugoni-business-club-celebration-lunch.webp",
        width: 1600,
        height: 1200,
        alt: "Dr. Michael Njo with a large group of Dugoni Business Club members at a celebration lunch.",
        caption: "Celebration lunch for another great year.",
      },
      {
        src: "/media/dugoni-business-club-golf.webp",
        width: 1600,
        height: 1200,
        alt: "Dr. Michael Njo seated at a clubhouse table with four Dugoni Business Club leaders after a round of golf.",
        caption: "A round of golf with club leadership before finals.",
      },
    ],
    body: [
      "Dugoni Business Club Symposium. Thank you to our industry sponsors!",
      "Great evening at the Dugoni Alumni meeting with Business Club members.",
      "Alumni Reunion! Great seeing, and now working with, my colleagues and classmates. What a privilege to help them with their transitions and their businesses!",
      "Celebration lunch for another great year. Proud to be your advisor and consultant! And supporting the leadership at the Dugoni Business Club with a nice round of golf and down time before finals.",
    ],
  },
];

export function buildCommunityPostPath(slug: string) {
  return `/blog/${slug}`;
}

export function getCommunityPostBySlug(slug: string) {
  return communityPosts.find((post) => post.slug === slug);
}

// Date-gated homepage editorial feature; the original posts remain in News.
export function getFeaturedHolidayGreeting(referenceDate: Date) {
  if (
    referenceDate >= new Date("2027-01-01T00:00:00-08:00") &&
    referenceDate < new Date("2027-01-08T00:00:00-08:00")
  ) {
    return getCommunityPostBySlug("happy-new-year-2027");
  }
  if (
    referenceDate >= new Date("2026-12-25T00:00:00-08:00") &&
    referenceDate < new Date("2026-12-26T00:00:00-08:00")
  ) {
    return getCommunityPostBySlug("merry-christmas-2026");
  }
  return undefined;
}

export function getCommunityPostByPath(pathname: string) {
  return communityPosts.find((post) => buildCommunityPostPath(post.slug) === pathname);
}
